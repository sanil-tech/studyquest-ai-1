import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Clock, Heart, BookOpen, Lightbulb, ChevronDown, Trophy, Star } from "lucide-react";

const TIP_CATEGORIES = [
  {
    id: "rewards",
    icon: Gift,
    title: "Sistem Ganjaran",
    subtitle: "Gunakan syiling emas dengan bijak",
    tips: [
      { title: "Tetapkan Matlamat Bersama", body: "Duduk bersama anak anda dan tetapkan matlamat syiling yang realistik. Contohnya: 'Kumpul 50 syiling untuk ganjaran kecil, 200 syiling untuk ganjaran besar.'" },
      { title: "Ganjaran Bukan Material", body: "Tidak semua ganjaran perlu barang. Masa berkualiti bersama keluarga, pilihan filem malam, atau aktiviti kegemaran juga merupakan ganjaran yang berkesan." },
      { title: "Jangan Terlalu Mudah atau Susah", body: "Ganjaran yang terlalu mudah dicapai hilang motivasi. Yang terlalu susah pula membuat anak putus asa. Cari keseimbangan yang sesuai." },
      { title: "Konsisten dengan Pengesahan", body: "Luluskan permintaan ganjaran dengan cepat. Anak akan kehilangan semangat jika terlalu lama menunggu pengesahan." },
    ],
  },
  {
    id: "habits",
    icon: Clock,
    title: "Tabiat Belajar Konsisten",
    subtitle: "Bina rutin belajar yang berkekalan",
    tips: [
      { title: "Tetapkan Masa Belajar Tetap", body: "Pilih masa yang sama setiap hari untuk belajar, contohnya selepas Asar atau selepas makan malam. Konsistensi membina tabiat." },
      { title: "Sesi Pendek tetapi Kerap", body: "20-30 minit setiap sesi lebih berkesan daripada 2 jam sekali seminggu. Otak anak belajar lebih baik dalam tempoh pendek." },
      { title: "Rayakan Streak", body: "Apabila anak belajar 7 hari berturut-turut, raikan. Beri pujian dan kenal pasti ganjaran kecil untuk menggalakkan streak berterusan." },
      { title: "Hari Rehat yang Sihat", body: "Benarkan satu hari rehat seminggu untuk mengelakkan keletihan. Belajar berlebihan boleh membakar motivasi." },
    ],
  },
  {
    id: "motivation",
    icon: Heart,
    title: "Motivasi & Sokongan",
    subtitle: "Galakkan tanpa tekanan",
    tips: [
      { title: "Puji Usaha, Bukan Skor", body: "Katakan 'Saya bangga kamu berusaha hari ini!' bukan 'Baguslah dapat 90 markah'. Ini membina mentaliti yang sihat terhadap pembelajaran." },
      { title: "Tanya tentang Pembelajaran", body: "Tanya 'Apa yang kamu belajar hari ini?' bukan 'Berapa markah kamu?'. Ini menunjukkan anda menghargai proses belajar." },
      { title: "Elakkan Bandingkan", body: "Jangan bandingkan anak dengan rakan atau adik-beradik. Setiap anak berkembang pada kadar yang berbeza." },
      { title: "Jadi Contoh", body: "Tunjukkan minat kepada pembelajaran sendiri. Anak meniru tingkah laku ibu bapa." },
    ],
  },
  {
    id: "screen",
    icon: BookOpen,
    title: "Pengurusan Skrin",
    subtitle: "Keseimbangan antara belajar dan rehat",
    tips: [
      { title: "Had Masa yang Jelas", body: "Tetapkan had masa penggunaan aplikasi, contohnya 30-45 minit setiap sesi. Gunakan pemasa jika perlu." },
      { title: "Kawal Suasana", body: "Pastikan anak belajar di tempat yang selesa, cukup cahaya, dan jauh dari gangguan seperti TV atau permainan." },
      { title: "Rehat Aktif", body: "Galakkan rehat yang aktif — berdiri, regang, atau jalan-jalan sebentar. Ini menyegarkan otak dan mata." },
      { title: "Tidur Cukup", body: "Pastikan anak tidur 8-10 jam setiap malam. Tidur yang cukup penting untuk pembelajaran dan ingatan." },
    ],
  },
  {
    id: "progress",
    icon: Trophy,
    title: "Memantau Kemajuan",
    subtitle: "Gunakan data dengan bijak",
    tips: [
      { title: "Semak Laporan Mingguan", body: "Luangkan masa setiap minggu untuk menyemak laporan AI Insight. Ia membantu anda faham kekuatan dan kelemahan anak." },
      { title: "Fokus pada Penambahbaikan", body: "Lihat trend skor dari masa ke masa, bukan satu skor sahaja. Peningkatan kecil tetapi konsisten lebih bernilai." },
      { title: "Kenal Pasti Corak Belajar", body: "Perhatikan bila anak paling produktif — pagi atau petang? Susun jadual belajar mengikut corak ini." },
      { title: "Bercakap dengan Guru", body: "Kongsi maklumat kemajuan dari StudyQuest dengan guru sekolah untuk sokongan tambahan." },
    ],
  },
];

function TipCard({ tip }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-[#DEE3D8] overflow-hidden shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-[#F7F8F4] transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 text-[#133E30]" />
          </div>
          <span className="font-heading font-semibold text-[#10261F] text-sm">{tip.title}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-[#586D65] shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-4 pl-[60px] text-sm text-[#3C544B] leading-relaxed">{tip.body}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ParentTips() {
  return (
    <div className="space-y-6 pb-6 max-w-4xl mx-auto text-[#10261F]">
      {/* Header */}
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 text-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="inline-flex items-center gap-2 text-[#133E30] mb-2">
          <Lightbulb className="w-4 h-4 text-amber-600" />
          <span className="font-semibold text-xs uppercase tracking-wider">Tips Ibu Bapa</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-[#10261F]">Panduan Ibu Bapa</h1>
        <p className="text-sm text-[#586D65] mt-1">Tip praktikal untuk menyokong pembelajaran anak anda setiap hari.</p>
      </div>

      {/* Tip Categories */}
      {TIP_CATEGORIES.map((category, idx) => {
        const Icon = category.icon;
        return (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="space-y-3"
          >
            {/* Category Header */}
            <div className="bg-[#133E30] rounded-2xl p-4 text-white flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#FBBF24]" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-base leading-tight">{category.title}</h2>
                <p className="text-[#C7DCD2] text-xs mt-0.5">{category.subtitle}</p>
              </div>
            </div>

            {/* Tips */}
            <div className="space-y-2">
              {category.tips.map((tip, tipIdx) => (
                <TipCard key={tipIdx} tip={tip} />
              ))}
            </div>
          </motion.div>
        );
      })}

      {/* Footer note */}
      <div className="bg-[#EDF4F0] rounded-2xl p-4 border border-[#D4E2DA] text-center">
        <p className="text-sm text-[#133E30] font-semibold">
          Setiap anak adalah unik — sesuaikan tip ini mengikut keperluan pembelajaran anak anda.
        </p>
      </div>
    </div>
  );
}