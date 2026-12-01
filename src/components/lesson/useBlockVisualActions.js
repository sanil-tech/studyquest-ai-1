// src/components/lesson/useBlockVisualActions.js
// Hook ringkas untuk mengurus penjanaan semula dan set semula imej AI khusus mengikut blok/kad

import { useState, useCallback } from "react";
import { generateBlockCustomImage } from "@/services/aiImageEngine";

export function useBlockVisualActions({ lessonMeta = {}, onUpdateContent }) {
  const [generatingKey, setGeneratingKey] = useState("");
  const [notices, setNotices] = useState({});

  const regenerate = useCallback(
    async ({
      targetKey = "default",
      cardType,
      cardLabel,
      diagnostics,
      sourceText = "",
      visualStyleId = "watercolor_storybook",
      customInstruction = "",
      prompt = "",
      storyHook = null,
      applyPatch
    }) => {
      if (generatingKey) return;
      setGeneratingKey(targetKey);
      setNotices((prev) => ({ ...prev, [targetKey]: null }));

      try {
        const result = await generateBlockCustomImage({
          cardType,
          cardLabel,
          diagnostics,
          sourceText,
          visualStyleId,
          customInstruction,
          promptOverride: prompt,
          storyHook,
          metadata: lessonMeta
        });

        if (result?.url && onUpdateContent && applyPatch) {
          onUpdateContent((prevContent) => applyPatch(prevContent || {}, result));
        }

        setNotices((prev) => ({
          ...prev,
          [targetKey]: result?.isFallback
            ? {
                type: "fallback",
                message:
                  "Pelayan imej AI luar talian — imej rujukan topik dipaparkan. Klik 'Guna Rajah Asal' untuk kembali ke rajah asal."
              }
            : {
                type: "success",
                message: "Gambar blok berjaya dijana semula mengikut gaya visual pilihan."
              }
        }));
      } catch (err) {
        setNotices((prev) => ({
          ...prev,
          [targetKey]: {
            type: "error",
            message: err?.message || "Gagal menjana semula gambar blok ini."
          }
        }));
      } finally {
        setGeneratingKey("");
      }
    },
    [generatingKey, lessonMeta, onUpdateContent]
  );

  const reset = useCallback(
    ({ targetKey = "default", clearPatch }) => {
      if (generatingKey) return;
      if (onUpdateContent && clearPatch) {
        onUpdateContent((prevContent) => clearPatch(prevContent || {}));
      }
      setNotices((prev) => ({ ...prev, [targetKey]: null }));
    },
    [generatingKey, onUpdateContent]
  );

  return {
    generatingKey,
    notices,
    regenerate,
    reset
  };
}
