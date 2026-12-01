// src/components/lesson/CustomBlockImageFrame.jsx
// Bingkai paparan imej AI tersuai yang dijana semula khusus untuk mana-mana blok atau kad pelajaran

import React, { useState, useEffect } from "react";
import { Image as ImageIcon } from "lucide-react";
import { getVisualStylePreset } from "@/utils/generateDynamicImagePrompt";

export default function CustomBlockImageFrame({
  imageUrl = "",
  visualStyleId = "watercolor_storybook",
  alt = "Ilustrasi visual pembelajaran",
  compact = false,
  className = ""
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  if (!imageUrl || hasError) {
    return null;
  }

  const stylePreset = getVisualStylePreset(visualStyleId);

  return (
    <figure
      className={`rounded-xl overflow-hidden border border-[#DCE5DF] bg-white ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden bg-[#FDFCF8] flex items-center justify-center p-2 ${
          compact ? "h-40 sm:h-48" : "h-52 sm:h-64"
        }`}
      >
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>
      <figcaption className="px-3 py-1.5 bg-[#FAF8F2] border-t border-[#E6E1D3] flex items-center justify-between gap-2 text-[11px] text-[#4B5F53]">
        <span className="inline-flex items-center gap-1.5 font-medium truncate">
          <ImageIcon className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
          <span className="truncate">Ilustrasi Tersuai · {stylePreset.label}</span>
        </span>
      </figcaption>
    </figure>
  );
}
