import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Lightbulb, X } from "lucide-react";
import { replaceStudentVariables } from "@/lib/personalize";

/**
 * MascotGuide Component
 * 
 * Contextual companion featuring "Otan" (Borneo Orangutan) AI Guide & Learning Companion.
 * 
 * @param {Object} props
 * @param {string} props.message - Message or tip text from Otan
 * @param {string} props.emotion - Emotion/state ('excited' | 'curious' | 'thinking' | 'encourage' | 'encouraging' | 'happy' | 'celebrate' | 'proud')
 * @param {boolean} props.visible - Toggle visibility
 * @param {string} props.studentName - Student name for variable replacement
 * @param {Function} props.onClose - Optional close callback
 * @param {Function} props.onRequestHint - Optional callback to trigger AI hint
 */
export function MascotGuide({
  message = "Selamat bertualang, Pengembara!",
  emotion = "happy",
  visible = true,
  studentName = "Pengembara",
  onClose,
  onRequestHint
}) {
  if (!visible) return null;

  const formattedMessage = replaceStudentVariables(message, studentName);

  const getEmotionConfig = () => {
    switch (emotion) {
      case "excited":
        return {
          badge: "Otan Teruja",
          avatar: "🦧",
          avatarBg: "bg-amber-50 border-amber-200",
          surface: "bg-[#EDF4F0] border-[#D4E2DA]",
          labelColor: "text-[#B45309]"
        };
      case "curious":
        return {
          badge: "Otan Ingin Tahu",
          avatar: "🦧",
          avatarBg: "bg-amber-50 border-amber-200",
          surface: "bg-white border-[#DEE3D8]",
          labelColor: "text-[#B45309]"
        };
      case "thinking":
        return {
          badge: "Petunjuk Otan",
          avatar: "🦧",
          avatarBg: "bg-[#EDF4F0] border-[#D4E2DA]",
          surface: "bg-[#EDF4F0] border-[#D4E2DA]",
          labelColor: "text-[#133E30]"
        };
      case "encourage":
      case "encouraging":
        return {
          badge: "Semangat",
          avatar: "🦧",
          avatarBg: "bg-[#EDF4F0] border-[#D4E2DA]",
          surface: "bg-[#EDF4F0] border-[#D4E2DA]",
          labelColor: "text-[#133E30]"
        };
      case "celebrate":
      case "proud":
        return {
          badge: "Tahniah",
          avatar: "🦧",
          avatarBg: "bg-amber-50 border-amber-200",
          surface: "bg-[#EDF4F0] border-[#133E30]/30",
          labelColor: "text-[#133E30]"
        };
      case "happy":
      default:
        return {
          badge: "Panduan Otan",
          avatar: "🦧",
          avatarBg: "bg-amber-50 border-amber-200",
          surface: "bg-white border-[#DEE3D8]",
          labelColor: "text-[#133E30]"
        };
    }
  };

  const config = getEmotionConfig();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`relative border ${config.surface} rounded-2xl p-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-[#10261F] flex items-start gap-4 my-4`}
      >
        {/* Mascot Avatar */}
        <div className="relative shrink-0 flex flex-col items-center">
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${config.avatarBg} border flex items-center justify-center text-2xl sm:text-3xl`}
          >
            {config.avatar}
          </div>
          <span className="mt-1 text-[11px] font-semibold text-[#586D65]">
            Otan
          </span>
        </div>

        {/* Speech Bubble / Guidance Content */}
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${config.labelColor}`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{config.badge}</span>
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="text-[#637870] hover:text-[#10261F] transition-colors p-1 rounded-lg hover:bg-[#EFF4F0]"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-sm text-[#10261F] leading-relaxed">
            &ldquo;{formattedMessage}&rdquo;
          </p>

          {onRequestHint && (
            <button
              onClick={onRequestHint}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#EFF4F0] text-[#133E30] text-xs font-semibold rounded-xl border border-[#DEE3D8] transition-colors whitespace-nowrap"
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Minta Petunjuk Otan</span>
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
