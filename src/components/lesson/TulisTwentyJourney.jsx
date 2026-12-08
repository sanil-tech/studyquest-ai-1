import React, { useEffect, useId, useRef, useState } from "react";
import storyImage from "@/assets/images/tulis-11-20-storybook.webp";
import { checkWriting } from "../../../base44/shared/tulisTwenty.mjs";

import "./tulisTwentyJourney.css";

const paperWords=["sebelas","dua belas","tiga belas","empat belas","lima belas","enam belas","tujuh belas","lapan belas","sembilan belas","dua puluh"];

function PaperMission(){
  const [review,setReview]=useState("");
  return <aside className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
    <p className="text-sm font-bold uppercase tracking-wide text-amber-950">Misi bonus · Pilihan</p>
    <h3 className="text-xl font-extrabold">Cabaran label di kertas</h3>
    <ol className="list-decimal space-y-1 pl-5">
      <li>Tulis angka 11 hingga 20. Tulis satu nombor pada setiap baris.</li>
      <li>Di sebelah setiap angka, tulis nombor itu dalam perkataan.</li>
      <li>Bila sudah siap, tunjukkan tulisan kamu kepada ibu bapa atau guru.</li>
    </ol>
    <details className="rounded-xl bg-white px-3">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><span aria-hidden="true">▸</span>Lihat contoh jika perlu</summary>
      <ul className="grid grid-cols-2 gap-2 border-t border-amber-100 py-3 max-[380px]:grid-cols-1">
        {paperWords.map((word,i)=><li key={word}><strong>{11+i}</strong> · {word}</li>)}
      </ul>
    </details>
    <details className="rounded-xl bg-white px-3">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><span aria-hidden="true">▸</span>Untuk ibu bapa atau guru</summary>
      <div className="space-y-3 border-t border-amber-100 py-3">
        <p>Minta anak baca satu nombor. Semak turutan, bentuk angka, ejaan dan jarak. Puji satu perkara yang betul. Jika perlu, pilih satu tulisan untuk anak baiki.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} onClick={()=>setReview("checked")}>Sudah saya semak</button>
          <button type="button" className={secondary} onClick={()=>setReview("again")}>Cuba baiki satu lagi</button>
        </div>
        <p role="status">{review==="checked"?"Tahniah, kamu sudah berlatih menulis di kertas!":review==="again"?"Pilih satu nombor untuk ditulis semula. Tunjukkan tulisan baharu kamu.":""}</p>
      </div>
    </details>
    <p className="text-sm text-slate-700">Tiada orang dewasa sekarang? Tunjukkan kemudian. Pelajaran kamu sudah selesai.</p>
    <p className="text-sm text-slate-700">Butang semakan ini untuk pratonton sahaja. Maklum balas tidak disimpan.</p>
  </aside>;
}

const primary="min-h-11 rounded-xl bg-teal-800 px-4 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const secondary="min-h-11 rounded-xl border border-teal-800 px-4 py-2 font-semibold text-teal-950 focus-visible:outline";
const titles=["Cerita","Tulis bersama","Cuba sendiri","Semak tulisan di kertas","Kad imbas","Pengukuhan"];

function WritingBox({question,onNext,nextLabel="Seterusnya"}){
  const id=useId();
  const nextRef=useRef(null);
  const [draft,setDraft]=useState("");
  const [result,setResult]=useState(null);
  useEffect(()=>{if(result?.correct)nextRef.current?.focus();},[result]);
  return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(!result?.correct)setResult(checkWriting(question,draft));}}>
    <h3 id={id+"prompt"} className="text-lg font-bold">{question.instruction}</h3>
    <p id={id+"cue"} className="w-fit rounded-lg bg-teal-50 px-4 py-2 text-2xl font-bold">{question.cue}</p>
    <label htmlFor={id} className="block font-medium">Jawapan kamu</label>
    <input id={id} aria-describedby={id+"prompt "+id+"cue"} value={draft} onChange={e=>{setDraft(e.target.value);setResult(null);}}
      inputMode={question.format==="angka"?"numeric":"text"} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
      maxLength={40} readOnly={Boolean(result?.correct)} className="block min-h-12 w-full rounded-xl border border-teal-800 px-3 text-lg focus:outline focus:outline-2"/>
    {!result?.correct&&<button type="submit" className={primary}>Semak jawapan</button>}
    <p role="status" className="min-h-6 font-medium">{result?.message}</p>
    {result?.correct&&<button type="button" className={primary} ref={nextRef} onClick={onNext}>{nextLabel}</button>}
  </form>;
}

function StrokeModel(){
  const mark=useId();
  return <svg viewBox="0 0 220 96" role="img" aria-label="Contoh bentuk 1 dan 3, dengan titik mula dan arah tulisan." className="w-full max-w-[220px] rounded-lg bg-white">
    <defs><marker id={mark} viewBox="0 0 9 9" refX="7" refY="4.5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L9 4.5L0 9Z" fill="#03665a"/></marker></defs>
    <path d="M24 80h172" stroke="#a3c9c1" strokeWidth="1" strokeDasharray="4 4"/>
    <g fill="none" stroke="#03665a" strokeWidth="6" strokeLinecap="round" markerEnd={"url(#"+mark+")"}>
      <path d="M66 18V72"/><path d="M123 26C148 4 190 22 163 42C157 47 147 47 145 48C185 42 187 76 150 76C136 76 127 71 122 66"/>
    </g>
    <circle cx="66" cy="18" r="4" fill="#e69024"/><circle cx="123" cy="26" r="4" fill="#e69024"/>
  </svg>;
}

export default function TulisTwentyJourney({blocks}){
  const [step,S]=useState(-1), [index,I]=useState(0), [seen,V]=useState(false), [bonus,B]=useState(false), [done,D]=useState(false);
  const heading=useRef(null), answer=useRef(null);
  const go=(s,i=0)=>{S(s);I(i);V(false);};
  useEffect(()=>{if(step>=0)heading.current?.focus();},[step,index,bonus,done]);
  useEffect(()=>{if(step===4&&seen)answer.current?.focus();},[step,seen]);
  const data=i=>blocks[i].content;
  const next=(caption,fn)=> <button type="button" className={primary} onClick={fn}>{caption}</button>;
  const card=step===4?data(6).cards[index]:null;
  const q=step===5?data(5).questions[index]:null;
  return <section aria-label="Pratonton Tulis 11 hingga 20" className="sq-tulis min-w-0 rounded-3xl border border-teal-200 bg-[#f9faf1] text-slate-950">
    <header className="sq-tulis-header space-y-2 rounded-t-3xl bg-teal-950 p-4 text-white">
    <p className="text-sm font-semibold text-teal-100">Tulis 11 hingga 20 · Suku Penyu</p>
    <h2 tabIndex={-1} ref={heading} className="break-words text-2xl font-extrabold">{step===-1?data(0).title:done?"Pengembaraan selesai":titles[step]}</h2>
    {step>=0&&<><p className="text-sm text-teal-100">Langkah {step+1} daripada 6</p><div aria-hidden="true" className="grid grid-cols-6 gap-1">{titles.map((label,i)=><span key={label} className={i<=step?"h-1.5 rounded-full bg-amber-300":"h-1.5 rounded-full bg-teal-700"}/>)}</div></>}
    </header>
    <div className="sq-tulis-body space-y-4 p-4">
    {step===-1&&next("Mula pengembaraan",()=>go(0))}
    {step===0&&<div className="sq-tulis-story">
      <img src={storyImage} alt="Suku Penyu melihat kertas label dan meletakkan hujung pensel padanya." width="1080" height="720" className="h-auto w-full rounded-2xl" />
      <div className="space-y-3"><p className="text-lg font-semibold">{data(0).text}</p><p>{data(1).text}</p>
      {next("Lihat cara menulis",()=>go(1))}</div>
    </div>}
    {step===1&&<>
      <p>Lihat cara menulis nombor ini.</p>
      <p className="text-2xl font-bold">{data(2).models[index].number} · {data(2).models[index].word}</p>
      {index===0?<><StrokeModel/><p>Mulakan pada titik jingga. Tulis 1 dahulu, kemudian 3.</p><p>Tulis tiga. Tinggalkan satu ruang. Tulis belas.</p></>:
        <p>{index===1?"Sebelas ditulis sebagai satu perkataan.":"Dua puluh ditulis sebagai dua perkataan, tanpa belas."}</p>}
      {next(index<2?"Contoh seterusnya":"Cuba sendiri",()=>index<2?go(1,index+1):go(2))}
    </>}
    {step===2&&<WritingBox key={"try"+index} question={data(4).examples[index]} onNext={()=>index===0?go(2,1):go(3)} nextLabel={index===0?"Latihan seterusnya":"Tulis di kertas"}/>}
    {step===3&&<div className="space-y-3">
      <p>Tulis <strong>{data(3).paper.digit}</strong> pada kertas. Di bawahnya, tulis <strong>{data(3).paper.word}</strong>.</p>
      {!seen?next("Lihat contoh",()=>V(true)):<>
        <div className="rounded-xl bg-teal-50 p-4"><p className="text-3xl font-bold">{data(3).paper.digit}</p><p className="text-xl font-bold">{data(3).paper.word}</p></div>
        <p>Bandingkan dengan tulisan kamu. Lihat susunan dan bentuk angka, ejaan dan ruang antara perkataan.</p>
        <p>Kalau ada guru atau ibu bapa, tunjuk tulisan kamu dan baca nombor itu.</p>
      </>}
      <button type="button" className={seen?primary:secondary} onClick={()=>go(4)}>Teruskan ke kad imbas</button>
    </div>}
    {card&&<>
      <p>Kad {index+1} / {data(6).cards.length}</p>
      <p>{card.format==="angka"?"Tulis dalam angka.":"Tulis dalam perkataan."} Cuba dahulu, kemudian ketik kad.</p>
      <div className="sq-tulis-flip" data-revealed={seen}>
        <div className="sq-tulis-flip-inner">
          <button type="button" aria-hidden={seen} tabIndex={seen?-1:0} disabled={seen} onClick={()=>V(true)} className="sq-tulis-face rounded-2xl border-2 border-teal-800 bg-teal-50 p-4 text-center focus-visible:outline focus-visible:outline-offset-2">
            <strong className="block text-3xl">{card.cue}</strong><span>Ketik kad untuk semak</span>
          </button>
          <div hidden={!seen} ref={answer} tabIndex={-1} className="sq-tulis-face sq-tulis-back rounded-2xl border-2 border-teal-800 bg-teal-800 p-4 text-center font-bold text-white">
            <span className="block text-sm">Jawapan</span>
            <span className="block text-2xl">{card.number} · {card.format==="angka"?card.cue:card.answer}</span>
          </div>
        </div>
      </div>
      {seen&&next(index<data(6).cards.length-1?"Kad seterusnya":"Mula pengukuhan",()=>index<data(6).cards.length-1?go(4,index+1):go(5))}
    </>}
    {step===5&&(done?<><p role="status">{data(7).text}</p><PaperMission/></>:index===5&&!bonus?<div className="space-y-3">
      <h3 className="font-bold">Lima latihan selesai!</h3><p>Kamu boleh tamat di sini atau cuba lima soalan pilihan.</p>
      <div className="flex flex-wrap gap-2">{next("Cuba 5 soalan pilihan",()=>B(true))}<button type="button" className={secondary} onClick={()=>D(true)}>Tamat pengembaraan</button></div>
    </div>:q&&<>
      <p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} / 5</p>
      <WritingBox key={"quiz"+index} question={q} onNext={()=>index===9?D(true):I(index+1)} nextLabel={index===9?"Tamat pengembaraan":"Soalan seterusnya"}/>
    </>)}
    </div>
    <p className="m-4 border-t border-teal-100 pt-3 text-sm text-slate-600">Pratonton sahaja. Tulisan di kertas tidak dinilai atau disimpan oleh aplikasi.</p>
  </section>;
}

# package.json (lines 1-101 of 101)
{
  "name": "base44-app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "dev:server": "tsx server.ts",
    "start": "node server.ts",
    "build": "vite build",
    "lint": "eslint . --quiet",
    "lint:fix": "eslint . --fix",
    "typecheck": "tsc -p ./jsconfig.json",
    "preview": "vite preview"
  },
  "dependencies": {
    "@base44/sdk": "^0.8.64",
    "@base44/vite-plugin": "^1.0.56",
    "@google/genai": "^3.6.1",
    "@hookform/resolvers": "^4.1.2",
    "@radix-ui/react-accordion": "^1.2.3",
    "@radix-ui/react-alert-dialog": "^1.1.6",
    "@radix-ui/react-aspect-ratio": "^1.1.2",
    "@radix-ui/react-avatar": "^1.1.3",
    "@radix-ui/react-checkbox": "^1.1.4",
    "@radix-ui/react-collapsible": "^1.1.3",
    "@radix-ui/react-context-menu": "^2.2.6",
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-dropdown-menu": "^2.1.6",
    "@radix-ui/react-hover-card": "^1.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-menubar": "^1.1.6",
    "@radix-ui/react-navigation-menu": "^1.2.5",
    "@radix-ui/react-popover": "^1.1.6",
    "@radix-ui/react-progress": "^1.1.2",
    "@radix-ui/react-radio-group": "^1.2.3",
    "@radix-ui/react-scroll-area": "^1.2.3",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slider": "^1.2.3",
    "@radix-ui/react-slot": "^1.1.2",
    "@radix-ui/react-switch": "^1.1.3",
    "@radix-ui/react-tabs": "^1.1.3",
    "@radix-ui/react-toast": "^1.2.2",
    "@radix-ui/react-toggle": "^1.1.2",
    "@radix-ui/react-toggle-group": "^1.1.2",
    "@radix-ui/react-tooltip": "^1.1.8",
    "@tanstack/react-query": "^5.84.1",
    "@types/express": "^5.0.6",
    "canvas-confetti": "^1.9.4",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "cmdk": "^1.0.0",
    "date-fns": "^3.6.0",
    "embla-carousel-react": "^8.5.2",
    "express": "^5.3.0",
    "framer-motion": "^11.16.4",
    "html2canvas": "^1.4.1",
    "input-otp": "^1.4.2",
    "jspdf": "^4.2.1",
    "lucide-react": "^0.475.0",
    "moment": "^2.30.1",
    "next-themes": "^0.4.4",
    "qrcode.react": "^3.2.0",
    "react": "^18.2.0",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.54.2",
    "react-hot-toast": "^2.6.0",
    "react-markdown": "^9.0.1",
    "react-resizable-panels": "^2.1.7",
    "react-router-dom": "^6.26.0",
    "recharts": "^2.15.4",
    "sonner": "^2.0.1",
    "tailwind-merge": "^3.0.2",
    "tailwindcss-animate": "^1.0.7",
    "three": "^0.171.0",
    "tsx": "^4.23.15",
    "vaul": "^1.1.2",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@eslint/js": "^9.19.0",
    "@types/node": "^22.13.5",
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "baseline-browser-mapping": "^2.8.32",
    "eslint": "^9.19.0",
    "eslint-plugin-react": "^7.37.4",
    "eslint-plugin-react-hooks": "^5.0.0",
    "eslint-plugin-react-refresh": "^0.4.18",
    "eslint-plugin-unused-imports": "^4.3.0",
    "globals": "^15.14.0",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.2",
    "vite": "^6.1.0"
  }
}