import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
export default function LedaGatewaySamplePanel() {
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [digest, setDigest] = useState("");
  async function generate() {
    if (started) return;
    setStarted(true);
    setMessage("Menjana satu klip ujian...");
    try {
      const { data } = await base44.functions.invoke("ledaGatewaySample", {});
      if (!data?.audioBase64) throw new Error(data?.reason || "Tiada audio.");
      const bytes = Uint8Array.from(atob(data.audioBase64), c => c.charCodeAt(0));
      setUrl(URL.createObjectURL(new Blob([bytes], { type: "audio/wav" })));
      setDownloadUrl(data.signedUrl || "");
      setDigest(data.sha256 || "");
      setMessage("Sampel Leda tersedia." + (data.credits == null ? "" : " Kredit: " + data.credits));
    } catch (error) {
      setMessage(error?.message || "Sampel gagal.");
    }
  }
  return <section className="mx-auto max-w-5xl p-4" aria-label="Ujian Gateway Leda">
    <h2>Kenali Sifar · Sampel Leda Gateway</h2>
    <button type="button" className="p-2 rounded border" disabled={started} onClick={generate}>Jana satu sampel Leda Ceria</button>
    <p role="status">{message}</p>
    {digest && <output aria-label="SHA-256 WAV">{digest}</output>}
    {url && <><audio controls src={url} aria-label="Dengar sampel Leda Gateway"/><a href={downloadUrl || url} download="Kenali-Sifar-Leda-Ceria.wav">Muat turun sampel Leda</a></>}
  </section>;
}
