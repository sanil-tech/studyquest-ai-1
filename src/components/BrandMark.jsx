import React from "react";

export default function BrandMark({ variant = "light", compact = false, subtitle }) {
  const isDark = variant === "dark";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative flex items-center justify-center shrink-0 rounded-xl transition-transform duration-200 ${
          compact ? "w-9 h-9" : "w-10 h-10"
        } ${
          isDark
            ? "bg-[#193B2F] border border-[#2C5B4A]"
            : "bg-[#133E30] shadow-sm"
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          className={compact ? "w-5 h-5" : "w-6 h-6"}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Open Academy Book / Botanical Leaf Base */}
          <path
            d="M6.5 23.5C6.5 18.2 10.6 14 16.5 14H18V26.5H14.2C10.5 26.5 8 25.4 6.5 23.5Z"
            fill="#F7F8F4"
            fillOpacity="0.95"
          />
          <path
            d="M29.5 23.5C29.5 18.2 25.4 14 19.5 14H18V26.5H21.8C25.5 26.5 28 25.4 29.5 23.5Z"
            fill="#D4E8DD"
            fillOpacity="0.92"
          />
          {/* Compass North Star in Warm Amber Gold */}
          <path
            d="M18 5.5L20.1 10.8L25.4 12.9L20.1 15L18 20.3L15.9 15L10.6 12.9L15.9 10.8L18 5.5Z"
            fill="#F59E0B"
          />
        </svg>
      </div>

      {!compact && (
        <div className="min-w-0 leading-none">
          <span
            className={`font-heading font-extrabold tracking-tight text-lg block ${
              isDark ? "text-[#F4F7F4]" : "text-[#10261F]"
            }`}
          >
            StudyQuest
          </span>
          {subtitle && (
            <span
              className={`text-[11px] font-medium block mt-1 truncate ${
                isDark ? "text-[#8FA89F]" : "text-[#5A6E67]"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
