export default function SubtopicRewardNotice({reward}) {
  if(!reward)return null;
  const {status,xp,coins}=reward;
  const message=status==="awarded"?(xp>0?`Misi berjaya! +${xp} XP +${coins} syiling`:`Laluan Rahsia berjaya! +${coins} syiling`):
    status==="pending_review"?"Kemajuan disimpan. Ganjaran masih dalam semakan.":
    ["already_completed","already_claimed"].includes(status)?"Sudah selesai. Tiada ganjaran pendua.":"";
  return message?<p role="status" className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-950">{message}</p>:null;
}
