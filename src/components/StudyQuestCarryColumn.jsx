import React from "react";
import "./studyQuestCarryColumn.css";

export default function StudyQuestCarryColumn({column}) {
  const {a,b,phase,saTotal,carry,saDigit,puluhA,puluhB,puluhTotal}=column;
  const td="px-1 text-center align-middle";
  const resultSa=phase==="start"?null:phase==="ones"?saTotal:saDigit;
  const showCarry=phase==="carry"||phase==="total";
  return <div data-column-carry={phase} className="sq-carry-wrap mx-auto mt-3 w-full max-w-[17rem] rounded-xl border border-[#C3DACB] bg-white p-2.5 text-[#153C2C]">
    <table className="sq-carry-table w-full table-fixed border-collapse tabular-nums">
      <caption className="pb-1.5 text-sm font-extrabold">Kira dalam lajur</caption>
      <colgroup><col className="w-[12%]"/><col className="w-[44%]"/><col className="w-[44%]"/></colgroup>
      <thead><tr>
        <td/>
        <th scope="col" className={td+" rounded-t-lg bg-[#DFF2E7] py-1 text-sm font-black"}>Puluh</th>
        <th scope="col" className={td+" rounded-t-lg bg-[#FFF2CD] py-1 text-sm font-black"}>Sa</th>
      </tr></thead>
      <tbody className="text-2xl font-black">
        <tr className="h-8">
          <td/>
          <td className={td+" bg-[#EDF8F0]"}>{showCarry&&<span aria-label="1 puluh dibawa" data-carry-marker="1" className={"inline-grid size-7 place-items-center rounded-md border border-[#AD6E13] bg-[#FFDA83] text-base leading-none text-[#5C3D0E] "+(phase==="carry"?"sq-carry-flight":"")}>{carry}</span>}</td>
          <td className={td+" bg-[#FFF9E9]"}/>
        </tr>
        <tr className="h-9"><td/><td className={td+" bg-[#EDF8F0]"}>{puluhA||""}</td><td className={td+" bg-[#FFF9E9]"}>{a%10}</td></tr>
        <tr className="h-9"><td className={td}>+</td><td className={td+" bg-[#EDF8F0]"}>{puluhB||""}</td><td className={td+" bg-[#FFF9E9]"}>{b%10}</td></tr>
        <tr className="h-10 border-t-2 border-[#47765D]">
          <td/>
          <td data-result-puluh={phase==="total"?String(puluhTotal):""} className={td+" rounded-b-lg bg-[#DFF2E7]"}>{phase==="total"?puluhTotal:""}</td>
          <td data-result-sa={resultSa??""} className={td+(phase==="ones"?" rounded-b-lg bg-[#FFE1A1] text-[#5C3D0E]":" rounded-b-lg bg-[#FFF2CD]")}>{resultSa??""}</td>
        </tr>
      </tbody>
    </table>
    {phase==="ones"&&<p className="mt-2 text-center text-sm font-bold">Jumlah sementara di lajur Sa: {saTotal} sa</p>}
    {phase==="carry"&&<p className="mt-2 text-center text-sm font-bold">1 puluh dibawa. {saDigit} sa kekal di bawah.</p>}
    {phase==="total"&&<p className="mt-2 text-center text-sm font-bold">{[puluhA,puluhB,carry].filter(Boolean).join(" + ")} = {puluhTotal} puluh</p>}
  </div>;
}
