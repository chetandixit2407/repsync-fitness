import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Upload,
  Utensils,
} from 'lucide-react';
import { SAMPLE_MEALS, type SampleMeal } from '../data/demoData';
import type { AIMode, CheckInEntry } from '../types';

interface CheckInViewProps {
  aiMode: AIMode;
  checkIns: CheckInEntry[];
  isAnalyzing: boolean;
  errorMessage: string | null;
  onSubmitCheckIn: (payload: {
    note: string;
    sampleTitle?: string;
    imageUrl?: string;
    imageBase64?: string;
    mimeType?: string;
    forceOffline?: boolean;
  }) => Promise<void>;
}

const QUICK_CHIPS = [
  'Drank 2 glasses of water',
  'Low energy, took a 5m walk',
  'Home-cooked dal & rice',
];

export function CheckInView({
  aiMode,
  checkIns,
  isAnalyzing,
  errorMessage,
  onSubmitCheckIn,
}: CheckInViewProps) {
  const [selectedSample, setSelectedSample] = useState<SampleMeal | null>(SAMPLE_MEALS[0]);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | undefined>(undefined);
  const [uploadedMime, setUploadedMime] = useState<string | undefined>(undefined);
  const [note, setNote] = useState<string>(SAMPLE_MEALS[0].defaultNote);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Voice note state (Web Speech API with graceful fallback)
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  // Camera pose preview state (graceful fallback on denial/unavailable)
  const [cameraState, setCameraState] = useState<'idle' | 'active' | 'fallback'>('idle');
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleSelectSample = (sample: SampleMeal) => {
    setSelectedSample(sample);
    setUploadedPreview(null);
    setUploadedBase64(undefined);
    setUploadedMime(undefined);
    setNote(sample.defaultNote);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedSample(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setUploadedPreview(result);
      const commaIndex = result.indexOf(',');
      if (commaIndex !== -1) {
        setUploadedBase64(result.slice(commaIndex + 1));
        setUploadedMime(file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceNote = () => {
    const speechWindow = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceFeedback('Voice transcription unavailable in this browser — type or tap a quick check-in below.');
      return;
    }

    try {
      setVoiceFeedback(null);
      setIsListening(true);
      const recognition = new Recognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setNote((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceFeedback('Microphone access declined or unavailable — feel free to type your note.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceFeedback('Could not start voice input — type your check-in note below.');
    }
  };

  const handleToggleCamera = async () => {
    if (cameraState === 'active') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraState('idle');
      setCameraMessage(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState('fallback');
      setCameraMessage('Camera API unavailable in this browser — showing simulated posture alignment guide.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraState('active');
      setCameraMessage(null);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 40);
    } catch {
      setCameraState('fallback');
      setCameraMessage('Camera permission denied or no webcam detected — showing simulated posture guide.');
    }
  };

  const handleSubmit = async (forceOffline?: boolean) => {
    await onSubmitCheckIn({
      note,
      sampleTitle: selectedSample?.title,
      imageUrl: uploadedPreview ?? selectedSample?.imageUrl,
      imageBase64: uploadedBase64,
      mimeType: uploadedMime,
      forceOffline,
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <section className="pt-1 repsync-stagger" style={{ animationDelay: '0ms' }}>
        <p className="text-xs font-medium text-[#A4AEA5]">Zero calorie math · Non-medical</p>
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#F4F7F2] mt-0.5">
          Food &amp; Effort Check-In
        </h1>
      </section>

      {/* Meal Photo / Sample Picker + Voice/Text Note */}
      <section
        aria-label="Log check-in"
        style={{ animationDelay: '70ms' }}
        className="repsync-stagger repsync-card repsync-card-interactive repsync-card-glow p-4 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-[#B7FF00]">Pick a sample meal or upload</h2>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[34px] px-3 rounded-full bg-white/[0.07] border border-white/[0.14] text-xs font-semibold text-[#F4F7F2] hover:bg-white/[0.12] flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Upload Photo</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload meal photo"
          />
        </div>

        {/* 3 Sample Meal Thumbnails */}
        <div className="grid grid-cols-3 gap-2">
          {SAMPLE_MEALS.map((meal) => {
            const isSelected = selectedSample?.id === meal.id && !uploadedPreview;
            const imgFailed = brokenImages[meal.id];

            return (
              <button
                key={meal.id}
                type="button"
                onClick={() => handleSelectSample(meal)}
                className={`rounded-[14px] overflow-hidden text-left border transition-all ${
                  isSelected
                    ? 'border-[#B7FF00] ring-1 ring-[#B7FF00]/60'
                    : 'border-white/[0.09] opacity-80 hover:opacity-100'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#101A10] relative overflow-hidden">
                  {!imgFailed ? (
                    <img
                      src={meal.imageUrl}
                      alt={meal.title}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [meal.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#142016] to-[#0A0E0B] p-1 text-center">
                      <Utensils className="w-4 h-4 text-[#B7FF00] mb-1" aria-hidden="true" />
                      <span className="text-[10px] text-[#A4AEA5] leading-tight">{meal.title}</span>
                    </div>
                  )}
                </div>
                <p className="p-2 text-[11px] leading-tight font-semibold text-[#F4F7F2] bg-[#0B100C] min-h-[38px] flex items-center">
                  {meal.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Uploaded Image Preview if user uploaded a file */}
        {uploadedPreview && (
          <div className="relative rounded-[14px] overflow-hidden border border-[#B7FF00]/50 aspect-[16/9] bg-black/40">
            <img
              src={uploadedPreview}
              alt="Uploaded meal preview"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                setUploadedPreview(null);
                setUploadedBase64(undefined);
                setUploadedMime(undefined);
              }}
              className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-black/75 text-[11px] font-semibold text-[#F4F7F2]"
            >
              Remove
            </button>
          </div>
        )}

        {/* Quick Voice-Note + Text Note */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="checkin-note" className="text-xs font-semibold text-[#F4F7F2]">
              Quick voice or text note
            </label>
            <button
              type="button"
              onClick={handleVoiceNote}
              className={`min-h-[34px] px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isListening
                  ? 'bg-[#B7FF00] text-[#101800]'
                  : 'bg-white/[0.07] border border-white/[0.14] text-[#F4F7F2] hover:bg-white/[0.12]'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Listening...</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
                  <span>Voice Note</span>
                </>
              )}
            </button>
          </div>

          <textarea
            id="checkin-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How are you fueling or feeling? (e.g., Dal & paneer lunch, or tired after work)"
            className="w-full rounded-[14px] bg-black/40 border border-white/[0.14] px-3 py-2.5 text-xs text-[#F4F7F2] placeholder:text-[#A4AEA5]/60 focus:outline-none focus:border-[#B7FF00]"
          />

          {voiceFeedback && (
            <p className="text-[11px] text-[#A4AEA5]">{voiceFeedback}</p>
          )}

          {/* 1-Tap Preset Chips */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setSelectedSample(null);
                  setNote(chip);
                }}
                className="min-h-[32px] px-2.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-[11px] text-[#A4AEA5] hover:text-[#F4F7F2] hover:border-white/25 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-[#F4F7F2] space-y-2">
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="repsync-pill-action px-3 py-1.5 text-xs"
            >
              Tag with Offline Heuristic
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={isAnalyzing}
          onClick={() => handleSubmit()}
          className="repsync-btn-primary w-full min-h-[48px] text-sm flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Tagging Check-In...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                Log Qualitative Check-In ({aiMode === 'live' ? 'Live Gemini' : 'Heuristic'})
              </span>
            </>
          )}
        </button>
      </section>

      {/* Recent Qualitative Check-In Output */}
      <section
        aria-label="Recent check-ins"
        style={{ animationDelay: '140ms' }}
        className="repsync-stagger space-y-2.5"
      >
        <h2 className="text-xs font-semibold text-[#A4AEA5] px-0.5">Recent reflections</h2>

        {checkIns.map((entry) => (
          <article key={entry.id} className="repsync-card repsync-card-interactive p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#F4F7F2] leading-snug">{entry.title}</p>
                <p className="text-[11px] text-[#A4AEA5]">
                  {entry.timestamp} · {entry.effortTag} · {Math.round(entry.confidence * 100)}% confidence
                </p>
              </div>
              {entry.imageUrl && !brokenImages[entry.id] && (
                <img
                  src={entry.imageUrl}
                  alt={entry.title}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [entry.id]: true }))}
                  className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                />
              )}
            </div>

            {/* Qualitative Labels (Clean unboxed / subtle inline summary) */}
            <p className="text-xs font-semibold text-[#B7FF00]">
              {entry.labels.join(' · ')}
            </p>
            <p className="text-xs text-[#F4F7F2]/90 leading-relaxed">{entry.supportiveNote}</p>
          </article>
        ))}
      </section>

      {/* Optional Browser Camera / Pose Preview Card */}
      <section
        aria-label="Optional form camera preview"
        style={{ animationDelay: '210ms' }}
        className="repsync-stagger repsync-card repsync-card-interactive p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#F4F7F2]">Optional Form Camera</h2>
            <p className="text-[11px] text-[#A4AEA5] mt-0.5">
              On-device preview only — nothing is uploaded or recorded.
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleCamera}
            className="min-h-[38px] px-3 rounded-full bg-white/[0.08] border border-white/[0.15] text-xs font-semibold text-[#F4F7F2] flex items-center gap-1.5 shrink-0"
          >
            {cameraState === 'active' ? (
              <>
                <CameraOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
                <span>Preview</span>
              </>
            )}
          </button>
        </div>

        {cameraState === 'active' && (
          <div className="relative rounded-[14px] overflow-hidden border border-[#B7FF00]/40 aspect-[4/3] bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            <div className="absolute inset-x-3 bottom-2.5 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-sm text-[11px] text-[#F4F7F2]">
              Simulated alignment guide: Keep shoulders relaxed and chest tall in frame.
            </div>
          </div>
        )}

        {cameraState === 'fallback' && (
          <div className="rounded-[14px] p-3.5 bg-black/35 border border-white/[0.08] space-y-2">
            <p className="text-xs font-semibold text-[#B7FF00]">Simulated Pose Alignment Guide</p>
            <p className="text-xs text-[#A4AEA5] leading-relaxed">{cameraMessage}</p>
            <ul className="text-[11px] text-[#F4F7F2]/85 space-y-1 pt-1">
              <li>1. Stack ears softly over shoulders during wall push-ups.</li>
              <li>2. Track knees gently in line with toes on sit-to-stands.</li>
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
