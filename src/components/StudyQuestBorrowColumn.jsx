import React from "react";
import "./studyQuestCarryColumn.css";

export default function StudyQuestBorrowColumn({column}) {
  const {phase,originalPuluh,originalSa,subtractPuluh,subtractSa,newPuluh,newSa,resultPuluh,resultSa}=column;
  const exchanged=["exchange","ones","tens","total"].includes(phase);
  const onesDone=["ones","tens","total"].includes(phase);
  const tensDone=["tens","total"].includes(phase);
  const puluh="bg-[#EDF8F0] p-1 text-center";
  const sa="bg-[#FFF9E9] p-1 text-center";
  const original=(n)=>exchanged?<del className="text-lg text-[#5C635D]" aria-label={n+" sebelum ditukar"}>{n}</del>:n;
  return <div data-column-borrow={phase} className="mx-auto mt-3 w-full max-w-[20rem] rounded-xl border border-[#C3DACB] bg-white p-2.5 text-[#153C2C]">
    <table className="w-full table-fixed border-collapse tabular-nums">
      <caption className="pb-1.5 text-sm font-extrabold">Kira dalam lajur</caption>
      <colgroup><col className="w-[12%]"/><col className="w-[44%]"/><col className="w-[44%]"/></colgroup>
      <thead><tr><td/><th scope="col" className="rounded-t-lg bg-[#DFF2E7] py-1 text-sm">Puluh</th><th scope="col" className="rounded-t-lg bg-[#FFF2CD] py-1 text-sm">Sa</th></tr></thead>
      <tbody className="text-2xl font-black">
        {exchanged&&<tr>
          <td/>
          <td className={puluh}><span data-borrow-puluh={newPuluh} className="inline-block rounded-md bg-[#CDEBD5] px-2">{newPuluh}</span></td>
          <td className={sa}><span data-borrow-sa={newSa} className="inline-block rounded-md bg-[#FFDA83] px-2">{newSa}</span></td>
        </tr>}
        <tr><td/><td className={puluh}>{original(originalPuluh)}</td><td className={sa+(phase==="blocked"?" !bg-[#FFE1A1]":"")}>{original(originalSa)}</td></tr>
        <tr><td className="text-center">−</td><td className={puluh}>{subtractPuluh||""}</td><td className={sa+(phase==="blocked"?" !bg-[#FFE1A1]":"")}>{subtractSa}</td></tr>
        <tr className="h-10 border-t-2 border-[#47765D]"><td/><td data-borrow-result-puluh={tensDone?resultPuluh:""} className="rounded-b-lg bg-[#DFF2E7] text-center">{tensDone?resultPuluh||"":""}</td><td data-borrow-result-sa={onesDone?resultSa:""} className="rounded-b-lg bg-[#FFF2CD] text-center">{onesDone?resultSa:""}</td></tr>
      </tbody>
    </table>
    {phase==="exchange"&&<div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-center text-sm font-black">
      <span className="rounded-md bg-[#DFF2E7] px-2 py-1">1 puluh</span><span aria-hidden="true" className="sq-borrow-arrow">→</span><span className="rounded-md bg-[#FFF2CD] px-2 py-1">10 sa</span><span className="basis-full">{10} + {originalSa} = {newSa} sa</span>
    </div>}
    {phase==="ones"&&<p className="mt-2 text-center text-sm font-bold">{newSa} − {subtractSa} = {resultSa} sa</p>}
  </div>;
}
