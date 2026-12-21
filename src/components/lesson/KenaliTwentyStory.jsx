import React from "react";
import storybook from "@/assets/images/kenali-11-20-storybook.webp";

export default function KenaliTwentyStory({ focusMarbles = false } = {}) {
  return <figure data-twenty-story className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-300 bg-[#352519]">
    <img src={storybook} width={1080} height={720}
      alt="Suku Penyu memandang ke arah guli sambil menghulurkan tangan ke dua bekas di atas meja."
      className="block h-auto w-full"/>
    {focusMarbles&&<svg aria-hidden="true" viewBox="0 0 1080 720" className="pointer-events-none absolute inset-0 h-full w-full" data-mission-marble-focus>
      <path d="M693 436 Q666 438 665 462 L669 548 Q671 577 700 581 L997 580 Q1028 580 1035 553 Q1036 547 1030 529 L987 454 Q974 434 945 436 Z" fill="none" stroke="#264421" strokeWidth="11" strokeLinejoin="round"/>
      <path d="M693 436 Q666 438 665 462 L669 548 Q671 577 700 581 L997 580 Q1028 580 1035 553 Q1036 547 1030 529 L987 454 Q974 434 945 436 Z" fill="none" stroke="#ffed8a" strokeWidth="6" strokeLinejoin="round" className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700"/>
    </svg>}
  </figure>;
}
