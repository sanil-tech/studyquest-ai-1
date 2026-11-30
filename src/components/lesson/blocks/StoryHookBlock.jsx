// src/components/lesson/blocks/StoryHookBlock.jsx
// Blok 1: Kisah Permulaan & Konteks Harian
// Memaparkan ilustrasi banner cerita naratif yang diselaraskan dengan teks cerita + suara guru semula jadi

import React from "react";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import TeacherVoiceButton from "../TeacherVoiceButton";
import imgKebunRambutan from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import imgBerkasPuluh from "@/assets/images/story_t1_berkas_puluh_1796045544837.jpg";
import imgKantinKaripap from "@/assets/images/story_t2_kantin_karipap_1796045543896.jpg";
import imgPizaPecahan from "@/assets/images/story_t3_piza_pecahan_1796045545370.jpg";
import imgKedaiBukuWang from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import imgKelasJamBentuk from "@/assets/images/story_t5_kelas_jam_bentuk_1796045547396.jpg";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

function resolveStoryBanner(content) {
  const candidateImg = content?.image_url || content?.visual_url || "";
  if (candidateImg && !candidateImg.startsWith("data:")) {
    return candidateImg;
  }
  const combined = `${content?.topic || ""} ${content?.subtopic || ""} ${content?.story_text || ""}`.toLowerCase();
  if (/(wang|beli|guli|ringgit|sen|kedai|harga|duit)/i.test(combined)) {
    return imgKedaiBukuWang;
  }
  if (/(tambah|tolak|makan|kantin|karipap|biskut|jumlah|baki)/i.test(combined)) {
    return imgKantinKaripap;
  }
  if (/(pecahan|piza|bahagian|potong|setengah|suku)/i.test(combined)) {
    return imgPizaPecahan;
  }
  if (/(puluh|sa|bilang|ikat|batang|nombor|bundar|tempat)/i.test(combined)) {
    return imgBerkasPuluh;
  }
  if (/(masa|waktu|jam|pukul|hari|bentuk|ruang)/i.test(combined)) {
    return imgKelasJamBentuk;
  }
  const subj = String(content?.subject || "").toLowerCase();
  if (subj.includes("sains")) return sainsArtImg;
  if (subj.includes("bahasa") || subj.includes("english")) return bahasaArtImg;
  return imgKebunRambutan;
}

export default function StoryHookBlock({
  content,
  mascot,
  studentName,
  ageTier,
  onComplete,
  isCompleted
}) {
  const storyText = personalize(content.story_text || "", studentName);
  const challengeText = personalize(content.help_continuation || "", studentName);
  const dialogue = personalize(content.mascot_dialogue || "", studentName);
  const mascotName = mascot?.includes("Ejen") ? "Ejen Suku" : "Suku Penyu";

  const bannerImg = resolveStoryBanner(content);

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const ageTierId = ageTier?.id || "early_primary";

  const fullNarration = [
    storyText,
    challengeText ? `Cabaran hari ini: ${challengeText}` : "",
    content.tts_script || dialogue
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <div className="bg-white border border-[#E2DED2] rounded-2xl overflow-hidden text-left">
      {/* Visual Banner Ilustrasi Cerita Naratif Mengikut Kandungan Cerita */}
      <div className="relative h-56 sm:h-64 bg-[#EEF3EE] overflow-hidden">
        <img
          src={bannerImg}
          alt={content.topic || "Ilustrasi situasi cerita"}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10241A]/75 via-[#10241A]/15 to-transparent" />
        <div className="absolute bottom-3.5 left-5 right-5 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#EAF4EE] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> Kisah Permulaan
          </span>
          <TeacherVoiceButton
            clipId="story-hook"
            text={fullNarration}
            studentName={studentName}
            ageTierId={ageTierId}
            mode="story"
            label="Dengar Cerita"
            variant="overlay"
          />
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {storyText && (
          <p className={`${bodyTextClass} text-[#1E3128] font-medium`}>
            {storyText}
          </p>
        )}

        {challengeText && (
          <div className="p-4 bg-[#F7F5EE] border border-[#E6E1D3] rounded-xl space-y-1">
            <span className="text-xs font-bold text-[#9A5518] block">
              Cabaran Hari Ini
            </span>
            <p className={`${bodyTextClass} text-[#2D4036]`}>
              {challengeText}
            </p>
          </div>
        )}

        {dialogue && (
          <div className="flex items-start gap-3.5 pt-1">
            <img
              src={sukuPenyuMascotImg}
              alt={mascotName}
              className="w-11 h-11 rounded-xl object-cover border border-[#E2DED2] shrink-0"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-[#0F5132] block">{mascotName}</span>
              <p className={`${bodyTextClass} text-[#2D4036] italic`}>
                &ldquo;{dialogue}&rdquo;
              </p>
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={onComplete}
          className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
        >
          {isCompleted ? "Kisah Selesai Dibaca" : "Mula Belajar"}
        </Button>
      </div>
    </div>
  );
}
