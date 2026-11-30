import React, { useState } from "react";
import BrandMark from "@/components/BrandMark";
import heroLoginArt from "@/assets/images/hero_login_academy_1796042290982.jpg";

export default function AuthLayout({ title, subtitle, footer, children }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] grid lg:grid-cols-12 items-stretch font-body">
      {/* Left Editorial Conservatory Showcase (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 xl:p-12 overflow-hidden bg-[#10261F] text-[#F7F8F4]">
        {!imgFailed ? (
          <img
            src={heroLoginArt}
            alt="Ruang pembelajaran konservatori tropika StudyQuest"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#133E30] via-[#0F2C22] to-[#0B1C16]" />
        )}

        {/* Measured scrim for crisp foreground legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0D211A]/85 via-[#0D211A]/25 to-[#0D211A]/90" />

        <div className="relative z-10">
          <BrandMark variant="dark" subtitle="Akademi KSSR & KSSM" />
        </div>

        <div className="relative z-10 max-w-lg space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FBBF24]">
            Kurikulum Standard Malaysia
          </p>
          <h2 className="font-heading text-3xl xl:text-4xl font-extrabold tracking-tight leading-[1.12] text-white">
            Pembelajaran tersusun yang berkembang mengikut rentak setiap murid.
          </h2>
          <p className="text-sm text-[#DCE7E1] leading-relaxed">
            Laluan misi berpandukan DSKP, pemantauan penguasaan Tahap 1 hingga 6, serta kerjasama terus antara murid, ibu bapa, dan guru.
          </p>
          <div className="pt-3 border-t border-white/15 flex items-center gap-6 text-xs text-[#C7D8D0] font-medium">
            <span>KSSR &amp; KSSM</span>
            <span>·</span>
            <span>Analitis TP1–TP6</span>
            <span>·</span>
            <span>Bimbingan Adaptif</span>
          </div>
        </div>
      </div>

      {/* Right Focused Form Column */}
      <div className="lg:col-span-6 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile BrandMark */}
          <div className="mb-8 lg:hidden">
            <BrandMark subtitle="Akademi KSSR & KSSM" />
          </div>

          <div className="mb-7">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#10261F]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-[#586D65] mt-2 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#DEE3D8] p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            {children}
          </div>

          {footer && (
            <div className="text-center text-sm text-[#586D65] mt-6">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}