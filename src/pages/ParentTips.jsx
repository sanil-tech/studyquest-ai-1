import React from "react";
import { Link } from "react-router-dom";
import { Gift, Clock, Heart, BookOpen, Lightbulb, ChevronDown, Trophy, Users, Shield, ArrowRight } from "lucide-react";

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
      { title: "Konsisten dengan Pengesahan", body: "Semak permintaan bersama anak. Jika diluluskan, beritahu bila dan bagaimana hadiah akan diberi." },
    ],
  },
  {
    id: "habits",
    icon: Clock,
    title: "Tabiat Belajar Konsisten",
    subtitle: "Bina rutin belajar yang berkekalan",
    tips: [
      { title: "Tetapkan Masa Belajar Tetap", body: "Pilih masa yang sama setiap hari untuk belajar, contohnya selepas Asar atau selepas makan malam. Konsistensi membina tabiat." },
      { title: "Sesi Pendek tetapi Kerap", body: "Mulakan dengan satu aktiviti pendek. Tambah masa jika anak masih selesa dan berminat." },
      { title: "Raikan usaha yang konsisten", body: "Raikan apabila anak kembali belajar atau berani mencuba semula. Hari rehat tidak menjejaskan nilai usaha mereka." },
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
      { title: "Tidur Cukup", body: "Kekalkan rutin tidur yang sesuai untuk anak. Pertimbangkan untuk menutup skrin sebelum waktu tidur." },
    ],
  },
  {
    id: "progress",
    icon: Trophy,
    title: "Memantau Kemajuan",
    subtitle: "Gunakan data dengan bijak",
    tips: [
      { title: "Semak rekod pembelajaran", body: "Buka rekod pembelajaran anak untuk melihat misi yang diselesaikan. Gunakannya sebagai titik mula perbualan, bukan satu-satunya ukuran penguasaan." },
      { title: "Fokus pada Penambahbaikan", body: "Lihat trend skor dari masa ke masa, bukan satu skor sahaja. Peningkatan kecil tetapi konsisten lebih bernilai." },
      { title: "Kenal Pasti Corak Belajar", body: "Perhatikan bila anak paling produktif — pagi atau petang? Susun jadual belajar mengikut corak ini." },
      { title: "Bercakap dengan Guru", body: "Kongsi maklumat kemajuan dari StudyQuest dengan guru sekolah untuk sokongan tambahan." },
    ],
  },
];

const shortcuts = [
  { to: "/parent/children", icon: Users, title: "Urus Anak", note: "Profil anak dan PIN Murid" },
  { to: "/parent/profile", icon: Shield, title: "Profil Ibu Bapa", note: "Tetapan akaun dan PIN Penjaga" },
  { to: "/parent/rewards", icon: Gift, title: "Ganjaran Keluarga", note: "Tetapkan hadiah dan kos syiling" },
];

function TipCard({ tip }) {
  return (
    <details className="group border-t border-[#E2EBE2] first:border-0">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold marker:hidden hover:bg-[#F1F7F1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#186C54] [&::-webkit-details-marker]:hidden sm:px-4 sm:text-base">
        {tip.title}
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-[#356653] group-open:rotate-180" />
      </summary>
      <p className="px-3 pb-4 text-sm leading-relaxed text-[#425B50] sm:px-4 sm:text-base">{tip.body}</p>
    </details>
  );
}

export default function ParentTips() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8 text-[#10261F]">
      <header className="relative isolate overflow-hidden rounded-[1.65rem] border border-[#315843] bg-[radial-gradient(ellipse_at_top_right,#416A48_0%,#164535_45%,#102F24_100%)] p-5 text-[#FFF9E9] shadow-sm sm:p-8">
        <Lightbulb aria-hidden="true" className="pointer-events-none absolute -right-3 -top-4 -z-10 size-36 rotate-12 text-[#FFE1A0]/15 sm:right-5 sm:size-44" />
        <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#FFDF93]">Portal Ibu Bapa</p>
        <h1 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight sm:text-4xl">Panduan Ibu Bapa</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#E2EFE3] sm:text-base">Cari bantuan untuk menggunakan StudyQuest dan cara menyokong anak belajar mengikut rentaknya.</p>
      </header>

      <section aria-labelledby="panduan-pautan" className="space-y-3">
        <h2 id="panduan-pautan" className="font-heading text-lg font-extrabold sm:text-xl">Bantuan pantas</h2>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {shortcuts.map(({ to, icon: Icon, title, note }) => (
            <Link key={to} to={to} className="flex min-h-[4.5rem] items-center gap-2.5 rounded-2xl border border-[#D6E3D7] bg-white p-3 hover:border-[#428369] hover:bg-[#F3F8F3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#186C54]">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#E8F1E7] text-[#215641]"><Icon aria-hidden="true" className="size-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold leading-snug">{title}</span>
                <span className="block text-xs leading-relaxed text-[#435B51]">{note}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#295D48]" />
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="panduan-belajar" className="space-y-3">
        <div>
          <h2 id="panduan-belajar" className="font-heading text-lg font-extrabold sm:text-xl">Sokong anak belajar di rumah</h2>
          <p className="mt-1 text-sm text-[#425B50]">Pilih topik, kemudian tekan tip yang ingin dibaca.</p>
        </div>
        <nav aria-label="Topik panduan" className="flex flex-wrap gap-2">
          {TIP_CATEGORIES.map(({ id, title }) => (
            <a key={id} href={"#panduan-" + id} className="inline-flex min-h-11 items-center rounded-xl border border-[#CBDCCD] bg-[#F0F6EE] px-3 text-sm font-bold text-[#235541] hover:border-[#428369] hover:bg-[#E7F0E4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#186C54]">{title}</a>
          ))}
        </nav>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {TIP_CATEGORIES.map(({ id, icon: Icon, title, subtitle, tips }) => (
            <section id={"panduan-" + id} key={id} aria-labelledby={"tajuk-" + id} tabIndex={-1} className="scroll-mt-24 rounded-2xl border border-[#D6E3D7] bg-white p-3 shadow-sm focus:outline-2 focus:outline-[#186C54]">
              <header className="flex items-center gap-3 rounded-xl bg-[#EAF3E8] p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#17513C] text-[#FFDF93]"><Icon aria-hidden="true" className="size-4" /></span>
                <div>
                  <h3 id={"tajuk-" + id} className="font-heading text-base font-extrabold text-[#163D2D]">{title}</h3>
                  <p className="mt-0.5 text-sm text-[#435B51]">{subtitle}</p>
                </div>
              </header>
              {tips.map(tip => <TipCard key={tip.title} tip={tip} />)}
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
