import React, { useState } from 'react';
import { Volume2, AlertCircle } from 'lucide-react';
import { EngagementBlock } from '../types/engagement';
import { formatMalaySpeechText } from '../lib/malaySpeechFormatter';

interface StudentLessonHookProps {
  block: EngagementBlock;
}

export default function StudentLessonHook({ block }: StudentLessonHookProps) {
  const [mediaError, setMediaError] = useState(false);

  const handleMediaError = () => {
    setMediaError(true);
  };

  const playTTS = () => {
    // Placeholder for actual TTS implementation
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(formatMalaySpeechText(block.text_content));
      utterance.lang = 'ms-MY';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Media Container or Fallback */}
      <div className="relative w-full aspect-video bg-[#EDF4F0] rounded-2xl overflow-hidden shadow-sm border border-[#D4E2DA] flex items-center justify-center">
        {block.media && !mediaError ? (
          block.media.type === 'VIDEO' ? (
            <video
              src={block.media.url}
              autoPlay
              muted
              playsInline
              loop
              onError={handleMediaError}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={block.media.url}
              alt="Media Pembelajaran"
              referrerPolicy="no-referrer"
              onError={handleMediaError}
              className="w-full h-full object-cover"
            />
          )
        ) : (
          // Fallback Mascot State
          <div className="flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-24 h-24 bg-white border border-[#D4E2DA] rounded-2xl flex items-center justify-center text-4xl shadow-sm">
              🐢
            </div>
            {mediaError && (
              <div className="flex items-center gap-2 text-rose-700 text-sm font-semibold bg-rose-50 border border-rose-200 px-3 py-1 rounded-xl">
                <AlertCircle className="w-4 h-4" /> Media tidak dapat dimuatkan
              </div>
            )}
          </div>
        )}
      </div>

      {/* Narrative Overlay */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] relative -mt-10 mx-4 z-10 flex gap-4 items-start">
        <div className="w-12 h-12 shrink-0 bg-[#EDF4F0] rounded-xl flex items-center justify-center text-2xl border border-[#D4E2DA] hidden sm:flex">
          🐢
        </div>

        <div className="flex-1 space-y-4">
          <p className="text-lg sm:text-xl font-medium text-[#10261F] leading-relaxed">
            {block.text_content}
          </p>

          <div className="flex justify-end">
            <button
              onClick={playTTS}
              className="flex items-center gap-2 px-5 py-3 bg-[#EDF4F0] hover:bg-[#D4E2DA] border border-[#D4E2DA] text-[#133E30] font-semibold rounded-xl transition-colors whitespace-nowrap"
              aria-label="Dengar audio teks ini"
            >
              <Volume2 className="w-5 h-5" />
              <span className="hidden sm:inline">Dengar Cerita</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
