import React, { useId, useState } from "react";
import storyImage from "@/assets/images/tulis-11-20-storybook.webp";
import { checkWriting } from "../../../base44/shared/tulisTwenty.mjs";

const primary="min-h-11 rounded-xl bg-teal-800 px-4 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const secondary="min-h-11 rounded-xl border border-teal-800 px-4 py-2 font-semibold text-teal-950 focus-visible:outline";
const titles=["Cerita","Tulis bersama","Cuba sendiri","Semak tulisan di kertas","Kad imbas","Pengukuhan"];

function WritingBox({question,onNext,nextLabel="Seterusnya"}){
  const id=useId();
  const [draft,setDraft]=useState("");
  const [result,setResult]=useState(null);
  return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(!result?.correct)setResult(checkWriting(question,draft));}}>
    <h3 id={id+"prompt"} className="text-lg font-bold">{question.instruction}</h3>
    <p id={id+"cue"} className="w-fit rounded-lg bg-teal-50 px-4 py-2 text-2xl font-bold">{question.cue}</p>
    <label htmlFor={id} className="block font-medium">Jawapan kamu</label>
    <input id={id} aria-describedby={id+"prompt "+id+"cue"} value={draft} onChange={e=>{setDraft(e.target.value);setResult(null);}}
      inputMode={question.format==="angka"?"numeric":"text"} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
      maxLength={40} readOnly={Boolean(result?.correct)} className="block min-h-12 w-full max-w-sm rounded-xl border border-teal-800 px-3 text-lg focus:outline focus:outline-2"/>
    {!result?.correct&&<button type="submit" className={primary}>Semak jawapan</button>}
    <p role="status" className="font-medium">{result?.message}</p>
    {result?.correct&&<button type="button" className={primary} onClick={onNext}>{nextLabel}</button>}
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
  const go=(s,i=0)=>{S(s);I(i);V(false);};
  const data=i=>blocks[i].content;
  const next=(caption,fn)=> <button type="button" className={primary} onClick={fn}>{caption}</button>;
  const card=step===4?data(6).cards[index]:null;
  const q=step===5?data(5).questions[index]:null;
  return <section aria-label="Pratonton Tulis 11 hingga 20" className="min-w-0 space-y-4 rounded-2xl border border-teal-100 bg-white p-4 text-slate-950 sm:p-6">
    <p className="text-sm font-semibold text-teal-900">Tulis 11 hingga 20 · Suku Penyu</p>
    <h2 className="text-2xl font-extrabold">{step===-1?data(0).title:titles[step]}</h2>
    {step>=0&&<p className="text-sm text-slate-600">Langkah {step+1} / 6</p>}
    {step===-1&&next("Mula pengembaraan",()=>go(0))}
    {step===0&&<>
      <img src={storyImage} alt="Suku Penyu melihat kertas label dan meletakkan hujung pensel padanya." width="1080" height="720" className="h-auto w-full max-w-3xl rounded-2xl" />
      <p className="text-lg">{data(0).text}</p><p>{data(1).text}</p>
      {next("Lihat cara menulis",()=>go(1))}
    </>}
    {step===1&&<>
      <p>Lihat cara menulis nombor ini.</p>
      <p className="text-2xl font-bold">{data(2).models[index].number} · {data(2).models[index].word}</p>
      {index===0?<><StrokeModel/><p>Mulakan pada titik jingga. Tulis 1 dahulu, kemudian 3.</p><p>Tulis tiga. Tinggalkan satu ruang. Tulis belas.</p></>:
        <p>{index===1?"Sebelas ditulis sebagai satu perkataan.":"Dua puluh ditulis sebagai dua perkataan, tanpa belas."}</p>}
      {next(index<2?"Contoh seterusnya":"Cuba sendiri",()=>index<2?go(1,index+1):go(2))}
    </>}
    {step===2&&<WritingBox key={"try"+index} question={data(4).examples[index]} onNext={()=>index===0?go(2,1):go(3)} nextLabel={index===0?"Latihan seterusnya":"Tulis di kertas"}/>}
    {step===3&&<>
      <p>Tulis <strong>{data(3).paper.digit}</strong> pada kertas. Di bawahnya, tulis <strong>{data(3).paper.word}</strong>.</p>
      {!seen?next("Lihat contoh",()=>V(true)):<>
        <div className="rounded-xl bg-teal-50 p-4"><p className="text-3xl font-bold">{data(3).paper.digit}</p><p className="text-xl font-bold">{data(3).paper.word}</p></div>
        <p>Bandingkan dengan tulisan kamu. Lihat susunan dan bentuk angka, ejaan dan ruang antara perkataan.</p>
        <p>Kalau ada guru atau ibu bapa, tunjuk tulisan kamu dan baca nombor itu.</p>
        <details className="rounded-xl border border-teal-600 p-3"><summary className="cursor-pointer font-semibold">Panduan guru / ibu bapa</summary>
          <p className="mt-2">Minta anak baca nombornya. Semak bentuk dan susunan angka, ejaan serta jarak. Puji satu perkara yang betul. Jika perlu, minta anak baiki satu perkara sendiri.</p></details>
        <p>Tiada orang dewasa sekarang? Kamu boleh sambung dan tunjuk kemudian.</p>
        {next("Teruskan ke kad imbas",()=>go(4))}
      </>}
    </>}
    {card&&<>
      <p>Kad {index+1} / {data(6).cards.length}</p>
      {!seen?<><p>{card.format==="angka"?"Tulis dalam angka.":"Tulis dalam perkataan."} Cuba dahulu, kemudian ketik kad.</p>
        <button type="button" aria-label="Ketik kad untuk semak" onClick={()=>V(true)} className="block min-h-28 w-full max-w-sm rounded-2xl border-2 border-teal-800 bg-teal-50 p-4 text-center">
          <strong className="block text-3xl">{card.cue}</strong><span>Ketik kad untuk semak</span>
        </button></>:<>
        <p role="status" className="rounded-2xl bg-teal-50 p-4 text-2xl font-bold">{card.number} · {card.format==="angka"?card.cue:card.answer}</p>
        {next(index<3?"Kad seterusnya":"Mula pengukuhan",()=>index<3?go(4,index+1):go(5))}
      </>}
    </>}
    {step===5&&(done?<p role="status">{data(7).text}</p>:index===5&&!bonus?<div className="space-y-3">
      <h3 className="font-bold">Lima latihan selesai!</h3><p>Kamu boleh tamat di sini atau cuba lima soalan pilihan.</p>
      <div className="flex flex-wrap gap-2">{next("Cuba 5 soalan pilihan",()=>B(true))}<button type="button" className={secondary} onClick={()=>D(true)}>Tamat pengembaraan</button></div>
    </div>:q&&<>
      <p>{index<5?"Latihan":"Pilihan"} · Soalan {index%5+1} / 5</p>
      <WritingBox key={"quiz"+index} question={q} onNext={()=>index===9?D(true):I(index+1)} nextLabel={index===9?"Tamat pengembaraan":"Soalan seterusnya"}/>
    </>)}
    <p className="border-t border-teal-100 pt-3 text-sm text-slate-600">Pratonton sahaja. Tulisan di kertas tidak dinilai atau disimpan oleh aplikasi.</p>
  </section>;
}
