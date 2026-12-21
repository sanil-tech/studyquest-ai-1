import React from "react";
import { Link } from "react-router-dom";
import { SifarSepuluhJourney } from "@/pages/Kp2027SifarSepuluhPage";

const studio = "/admin/content-studio";

export default function AdminSifarSepuluhReview() {
  return <main lang="ms" className="mx-auto max-w-3xl space-y-4 p-4">
    <header className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-teal-950">
      <Link to={studio} className="inline-flex min-h-11 items-center font-semibold underline">Kembali ke Studio</Link>
      <h1 className="text-xl font-bold">Pratonton draf: Kenali Sifar dan 10</h1>
      <p>Untuk semakan pengajaran KP2027. Tiada rekod murid atau ganjaran disimpan.</p>
    </header>
    <SifarSepuluhJourney mapTo={studio} returnLabel="Kembali ke Studio"/>
  </main>;
}
