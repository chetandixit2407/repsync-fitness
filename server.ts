import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_ID = 'gemini-helium';

function getServerApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY' || key.trim() === '') {
    return undefined;
  }
  return key.trim();
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = getServerApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const hasKey = Boolean(getServerApiKey());
    res.json({
      serverKeyConfigured: hasKey,
      model: MODEL_ID,
      provider: 'google-genai-interactions',
    });
  });

  app.post('/api/ai/adapt-routine', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(400).json({
        error: 'GEMINI_KEY_MISSING',
        message: 'No Gemini API key is configured on the server. Switch to Offline Heuristic Mode for deterministic zero-key adaptation.',
      });
      return;
    }

    const { timeAvailable, place, comfort, missedYesterday } = req.body ?? {};
    const validTime = [5, 10, 15].includes(Number(timeAvailable)) ? Number(timeAvailable) : 10;
    const validPlace = typeof place === 'string' && place.trim() ? place.trim() : 'Home';
    const validComfort = typeof comfort === 'string' && comfort.trim() ? comfort.trim() : 'Nervous beginner';
    const hadMissedDay = Boolean(missedYesterday);

    const systemInstruction =
      'You are RepSync, a warm, non-judgmental beginner fitness coach. ' +
      'Design a gentle, zero-equipment or place-appropriate micro-routine. ' +
      'Never give medical advice, never shame missed days, and keep cues concrete and beginner-safe.';

    const prompt =
      `Create a ${validTime}-minute micro-routine for someone at "${validPlace}" with comfort level "${validComfort}". ` +
      (hadMissedDay ? 'They missed yesterday, so keep the opening momentum welcoming and gentle. ' : '') +
      'Include 3 to 4 simple exercises with duration in seconds (between 30 and 90), target reps (6 to 15), and one concise simulated form cue per move.';

    const startedAt = Date.now();
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subtitle: { type: 'string' },
              adaptationReason: { type: 'string' },
              confidence: { type: 'number' },
              exercises: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    durationSec: { type: 'integer' },
                    targetReps: { type: 'integer' },
                    formCue: { type: 'string' },
                  },
                  required: ['name', 'durationSec', 'targetReps', 'formCue'],
                },
              },
            },
            required: ['title', 'subtitle', 'adaptationReason', 'confidence', 'exercises'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({
          error: 'EMPTY_MODEL_RESPONSE',
          message: 'Gemini returned an empty response. Try again or use Offline Heuristic Mode.',
        });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({
        ...parsed,
        durationMin: validTime,
        source: 'gemini-live',
        model: MODEL_ID,
        latencyMs: Date.now() - startedAt,
        promptUsed: prompt,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini request failed';
      res.status(502).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message,
      });
    }
  });

  app.post('/api/ai/analyze-checkin', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(400).json({
        error: 'GEMINI_KEY_MISSING',
        message: 'No Gemini API key is configured on the server. Switch to Offline Heuristic Mode for zero-key qualitative tagging.',
      });
      return;
    }

    const { note, imageBase64, mimeType, sampleTitle } = req.body ?? {};
    const safeNote = typeof note === 'string' ? note.trim() : '';
    const safeSample = typeof sampleTitle === 'string' ? sampleTitle.trim() : '';

    if (!safeNote && !imageBase64 && !safeSample) {
      res.status(400).json({
        error: 'EMPTY_INPUT',
        message: 'Provide a meal photo, sample selection, or quick voice/text check-in note.',
      });
      return;
    }

    const systemInstruction =
      'You are RepSync Check-In Coach. Provide qualitative, supportive, non-medical food & effort tags. ' +
      'NEVER calculate calories, NEVER mention macro grams, NEVER shame food choices, and NEVER make medical claims. ' +
      'Return 2 to 3 short qualitative labels (e.g., "Home-style protein + fiber", "Hydration check", "Light snack", "Steady recovery") and 1 warm, encouraging 1-2 sentence note.';

    const textPrompt =
      `Analyze this low-friction check-in. ` +
      (safeSample ? `Selected meal: "${safeSample}". ` : '') +
      (safeNote ? `User note: "${safeNote}". ` : '') +
      'Output qualitative labels, a supportive non-medical note, a short effort tag, and a confidence score between 0.7 and 0.98.';

    const inputPayload =
      typeof imageBase64 === 'string' && imageBase64.length > 0 && typeof mimeType === 'string'
        ? [
            {
              type: 'image' as const,
              mime_type: mimeType,
              data: imageBase64,
            },
            {
              type: 'text' as const,
              text: textPrompt,
            },
          ]
        : textPrompt;

    const startedAt = Date.now();
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: inputPayload,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              labels: {
                type: 'array',
                items: { type: 'string' },
              },
              supportiveNote: { type: 'string' },
              effortTag: { type: 'string' },
              confidence: { type: 'number' },
            },
            required: ['labels', 'supportiveNote', 'effortTag', 'confidence'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({
          error: 'EMPTY_MODEL_RESPONSE',
          message: 'Gemini returned an empty response.',
        });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({
        ...parsed,
        source: 'gemini-live',
        model: MODEL_ID,
        latencyMs: Date.now() - startedAt,
        promptUsed: textPrompt,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini check-in analysis failed';
      res.status(502).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RepSync server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
