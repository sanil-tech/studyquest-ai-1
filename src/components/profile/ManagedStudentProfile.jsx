import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Lock, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getChildSessionToken } from "@/lib/childSessionToken";
import {
  CREATURES, getCreatureById, getCreatureStageProgress, resolveCssAvatar, parseEquippedItems,
} from "@/lib/avatarSystem";
import AvatarDisplay from "@/components/avatar/AvatarDisplay";
import BadgeArtwork from "@/components/student/BadgeArtwork";
import { FIRST_MISSION_BADGE } from "../../../base44/shared/firstMissionBadge.mjs";

const AVATARS = [
  ["css-avatar:cyb_01", "Robot"], ["css-avatar:bst_01", "Musang"], ["css-avatar:bst_04", "Panda"],
  ["css-avatar:bst_05", "Anjing"], ["🐢", "Penyu"], ["🦖", "Dinosaur"], ["🐱", "Kucing"], ["⭐", "Bintang"],
];
const action = "inline-flex min-h-11 items-center justify-center rounded-xl border border-[#C6DAD0] bg-white px-4 py-2 text-sm font-bold text-[#173F30] hover:bg-[#EDF7EE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#296347] disabled:opacity-65";
const card = "min-w-0 rounded-2xl border border-[#D8E5D8] bg-white p-4 sm:p-5";

export default function ManagedStudentProfile({ user, progress, firstMissionCompleted, isChildMode, onUpdate, onExit, onLogout }) {
  const [panel, setPanel] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const pending = useRef(false);
  const creature = getCreatureById(user.selected_creature || "mat");
  const xp = Number.isFinite(progress?.total_xp) ? progress.total_xp : 0;
  const { currentStage, nextStage, percent, xpToNext } = getCreatureStageProgress(creature.id, xp);
  const pic = user.profile_picture_url;
  const avatar = user.selected_avatar || user.avatar_emoji || "🐢";
  const css = resolveCssAvatar(pic) || resolveCssAvatar(avatar);

  async function save(fields, kind) {
    if (!user.id || pending.current) return;
    pending.current = true;
    setSaving(true);
    setNotice(null);
    try {
      const result = await base44.functions.invoke("updateChildProfile", {
        child_id: user.id, child_session_token: getChildSessionToken() || undefined, ...fields,
      });
      const data = result?.data || result;
      const saved = data?.user;
      const matched = kind === "avatar"
        ? saved?.selected_avatar === fields.selected_avatar && !saved.profile_picture_url
        : saved?.selected_creature === fields.selected_creature;
      if (data?.success !== true || saved?.id !== user.id || !matched) throw new Error("Simpanan belum disahkan");
      onUpdate(saved, kind);
      setNotice({ text: kind === "avatar" ? "Avatar sudah disimpan." : "Peneman baharu sudah disimpan.", error: false });
    } catch {
      setNotice({ text: "Belum dapat disimpan. Cuba lagi.", error: true });
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  const toggle = value => { setNotice(null); setPanel(previous => previous === value ? "" : value); };

  return (
    <main className="mx-auto max-w-4xl space-y-4 pb-8 text-[#17382B] sm:space-y-5">
      <section aria-labelledby="my-profile-title" className="rounded-3xl bg-[#143D31] p-4 text-white sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className={`grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-[#FFE08B]/80 text-3xl sm:size-20 ${css ? `bg-gradient-to-br ${css.bg}` : "bg-white/10"}`}>
            {css ? <span aria-hidden="true">{css.emoji}</span> : pic ?
              <img src={pic} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> :
              <span aria-hidden="true">{avatar}</span>}
          </div>
          <div className="min-w-0 grow">
            <p className="text-sm font-bold text-[#FFE08B]">Kad Saya</p>
            <h1 id="my-profile-title" className="break-words font-heading text-2xl font-extrabold sm:text-3xl">{user.nickname || "Penjelajah"}</h1>
            <p className="text-sm text-[#D9ECE0]">{user.education_level || user.school_year || "Murid StudyQuest"}</p>
          </div>
          <button type="button" aria-expanded={panel === "avatar"} aria-controls="my-avatar-options" onClick={() => toggle("avatar")} className={`${action} w-full sm:w-auto`}>Tukar Avatar</button>
        </div>
        <div id="my-avatar-options" hidden={panel !== "avatar"} className="mt-4">
          <p className="mb-2 text-sm text-[#E2F2E7]">Pilih gambar watak untuk Kad Saya.</p>
          <div className="grid grid-cols-3 gap-2 min-[400px]:grid-cols-4 sm:grid-cols-8">
            {AVATARS.map(([value, label]) => {
              const selected = value === (resolveCssAvatar(pic) ? pic : !pic ? avatar : "");
              return <button key={value} type="button" aria-pressed={selected} disabled={saving}
                onClick={() => save({ selected_avatar: value, clear_profile_picture: true }, "avatar")}
                className={`relative min-h-14 min-w-0 rounded-xl border px-1 py-2 text-[#17382B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${selected ? "border-[#FFD788] bg-[#FFF1CC]" : "border-white/20 bg-white"}`}>
                {selected && <Check aria-hidden="true" className="absolute right-1 top-1 size-4" />}
                <span aria-hidden="true" className="block text-2xl leading-tight">{resolveCssAvatar(value)?.emoji || value}</span>
                <span className="block break-words text-xs font-bold">{label}</span>
              </button>;
            })}
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] sm:gap-5">
        <section className={card} aria-labelledby="my-companion-title">
          <h2 id="my-companion-title" className="font-heading text-lg font-extrabold text-[#173B2D]">Peneman Saya</h2>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#EDF5E9] p-3">
            <AvatarDisplay xp={xp} creatureId={creature.id} equippedItems={parseEquippedItems(user.equipped_avatar_items)} size="md" variant="plain" />
            <div className="min-w-0 grow">
              <p className="break-words font-heading text-base font-bold">{creature.name} · {currentStage.name}</p>
              <p className="mt-1 text-sm text-[#3C5646]">{nextStage ? `${xpToNext} XP lagi untuk ${currentStage.stage === 1 ? "menetas" : "membesar"}.` : "Peneman kamu sudah berkembang sepenuhnya."}</p>
              {nextStage && <progress aria-label="Kemajuan peneman" value={percent} max={100} className="mt-2 block h-2 w-full accent-[#24573D]" />}
            </div>
          </div>
          <button type="button" aria-expanded={panel === "companion"} aria-controls="my-companion-options"
            onClick={() => toggle("companion")} className={`${action} mt-3 w-full sm:w-auto`}>Tukar Peneman</button>
          <div id="my-companion-options" hidden={panel !== "companion"} className="mt-3">
            <div className="grid grid-cols-2 gap-2 min-[440px]:grid-cols-3">
              {CREATURES.map(item => (
                <button key={item.id} type="button" disabled={saving} aria-pressed={item.id === creature.id}
                  onClick={() => save({ selected_creature: item.id }, "companion")}
                  className={`${action} flex-wrap gap-1 px-2 ${item.id === creature.id ? "border-[#24573D] bg-[#E4F3E6]" : ""}`}>
                  <span aria-hidden="true">{item.emoji}</span> {item.name}
                  {item.id === creature.id && <Check aria-hidden="true" className="size-4" />}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className={card} aria-labelledby="my-collection-title">
          <h2 id="my-collection-title" className="font-heading text-lg font-extrabold">Koleksi Saya</h2>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#FFF6E5] p-3">
            <BadgeArtwork badge={FIRST_MISSION_BADGE} earned={firstMissionCompleted} className="size-16 shrink-0 sm:size-20" />
            <div className="min-w-0">
              <p className="font-heading text-base font-bold">{FIRST_MISSION_BADGE.name}</p>
              <p className="mt-1 text-sm text-[#534526]">{firstMissionCompleted ? "Lencana misi pertama kamu." : "Tamatkan satu misi untuk dapatkan lencana ini."}</p>
            </div>
          </div>
          <Link to="/achievements" className={`${action} mt-3 w-full gap-2 sm:w-auto`}>Lihat Koleksi <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </section>
      </div>

      <div aria-live="polite" className={saving || notice ? "rounded-xl bg-[#EDF5E9] p-3 text-sm font-semibold" : "sr-only"}>
        {saving ? "Menyimpan…" : notice ? <span className={notice.error ? "text-rose-800" : ""}>{notice.text}</span> : null}
      </div>
      <footer className="border-t border-[#D9E4D8] pt-3">
        <button type="button" onClick={isChildMode ? onExit : onLogout} className={`${action} w-full gap-2 sm:w-auto`}>
          {isChildMode ? <Lock aria-hidden="true" className="size-4" /> : <LogOut aria-hidden="true" className="size-4" />}
          {isChildMode ? "Kembali ke Portal Ibu Bapa" : "Log keluar"}
        </button>
      </footer>
    </main>
  );
}
