import React from "react";
import storybook from "@/assets/images/kenali-11-20-storybook.webp";

export default function KenaliTwentyStory() {
  return <figure className="sq-note-object w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-300 bg-[#352519]">
    <img src={storybook} width={1080} height={720}
      alt="Suku Penyu memandang ke arah guli sambil menghulurkan tangan ke dua bekas di atas meja."
      className="block h-auto w-full"/>
  </figure>;
}
