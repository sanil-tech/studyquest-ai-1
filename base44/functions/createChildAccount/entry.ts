import { createClientFromRequest } from "npm:@base44/sdk@0.8.65";
import { hashSecretPBKDF2, verifySecret } from "../../shared/authGuard.ts";
import { childSetupInput } from "../../shared/childOnboarding.mjs";

const avatarChoices = new Set(["🦖","🦉","🤖","⭐","🐱","🦊"]);
const codeChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function studentCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "SQ-" + [...bytes].map(value => codeChars[value % codeChars.length]).join("");
}
function reply(body: unknown, status = 200) { return Response.json(body, { status }); }
const validKey = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function(req: Request): Promise<Response> {
  let stage = "session";
  try {
    const client = createClientFromRequest(req);
    const actor = await client.auth.me().catch(() => null);
    if (!actor?.id) return reply({ success:false, error:"Log masuk semula sebagai ibu bapa." },401);
    const db = client.asServiceRole.entities;
    const parent = await db.User.get(actor.id);
    if (parent.id !== actor.id || parent.is_child_account === true || parent.app_role !== "parent") {
      return reply({ success:false,error:"Hanya akaun ibu bapa boleh mencipta profil anak." },403);
    }
    if (!parent.profile_completed || !parent.parent_pin_hash) {
      return reply({ success:false,error:"Lengkapkan akaun keluarga dan tetapkan PIN Penjaga dahulu." },409);
    }

    const body = await req.json().catch(() => ({}));
    const inputs = childSetupInput({ nickname:body.nickname, fullName:body.fullName, grade:body.grade,
      pin:body.pin, pinConfirmation:body.pin_confirmation, schoolName:body.school_name, className:body.class_name });
    if (inputs.error) return reply({ success:false,error:inputs.error },400);
    if (typeof body.setup_key !== "string" || !validKey.test(body.setup_key)) {
      return reply({ success:false,error:"Muat semula StudyQuest dan gunakan borang Tambah Anak yang terkini." },400);
    }

    const { nickname, grade, pin, fullName, schoolName, className } = inputs;
    const selectedAvatar = avatarChoices.has(body.selectedAvatar) ? body.selectedAvatar : "🦖";
    const selectedCreature = typeof body.selectedCreature==="string" && /^[a-z][a-z0-9_]{0,35}$/.test(body.selectedCreature) ? body.selectedCreature : "mat";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parent.id + ":" + body.setup_key.toLowerCase()));
    const tag = Array.from(new Uint8Array(digest).slice(0,16), byte=>byte.toString(16).padStart(2,"0")).join("");
    const email = "family-child-" + tag + "@studyquest.com";
    const prefix = nickname.toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,24) || "murid";
    const lookup = async () => (await db.User.filter({ email }, "-created_date", 2))[0];
    stage = "registration";
    let child = await lookup();
    if (!child) {
      // Virtual email is not the child's login and never goes to the browser.
      // Retrying the same form never generates a new registration address.
      try { await client.auth.register({ email, password:"Sq!" + crypto.randomUUID() + "9z", full_name:fullName || nickname }); }
      catch { /* creation can already have succeeded or be in flight; confirm below */ }
      child = await lookup();
    }
    if (!child?.id || (child.linked_parent_id && child.linked_parent_id !== parent.id)
        || (child.app_role && child.app_role !== "student") || child.role === "admin") throw new Error("Unexpected account");

    const childId = child.id;
    const ownership = { parent_id:parent.id,child_id:childId,status:"active" };
    stage = "profile";
    let relation = (await db.ParentChildRelationship.filter(ownership,"-created_date",1))[0];
    if (!relation) {
      const username = child.username || prefix + "_" + tag.slice(0,10);
      let sid = child.student_id;
      for (let i=0; !sid && i<6; i++) {
        const candidate = studentCode();
        if (!(await db.User.filter({student_id:candidate},"-created_date",1)).length) sid=candidate;
      }
      if (!sid) throw new Error("Student ID unavailable");
      child = await db.User.update(childId, {
        app_role:"student", is_child_account:true, linked_parent_id:parent.id, status:"active",
        nickname, full_name:fullName || nickname, username, student_id:sid,
        education_level:grade, school_year:grade,
        selected_avatar:selectedAvatar, avatar_emoji:selectedAvatar, selected_creature:selectedCreature,
        pin_hash:await hashSecretPBKDF2(pin), child_login_pin:null, pin_enabled:true, login_method:"both",
        country:parent.country || "Malaysia", preferred_language:"ms", profile_completed:true,
        school_name:schoolName || "", class_name:className || "",
      });
      if (child?.id!==childId || child.linked_parent_id!==parent.id || child.pin_enabled!==true || child.education_level!==grade) throw new Error("No saved profile receipt");

      stage = "initialisation";
      const [wallets, progress] = await Promise.all([
        db.Wallet.filter({ student_id:childId },"created_date",1),
        db.Progress.filter({ student_id:childId },"created_date",1),
      ]);
      if (!wallets.length && !(await db.Wallet.create({student_id:childId,balance:0}))?.id) throw new Error("No wallet receipt");
      if (!progress.length && !(await db.Progress.create({student_id:childId,total_xp:0,level:1,streak_days:0,total_study_time:0}))?.id) throw new Error("No progress receipt");

      stage = "family-link";
      relation = (await db.ParentChildRelationship.filter(ownership,"-created_date",1))[0];
      if (!relation) {
        await db.ParentChildRelationship.create({ ...ownership, relationship:"parent",linked_at:new Date().toISOString(),
          profile:{full_name:child.full_name,nickname,education_level:grade,selected_avatar:selectedAvatar,
            username:child.username,student_id:child.student_id},
        });
      }
    }

    // Verify durable results, not just successful SDK calls. A replay never resets a ready child's PIN.
    stage = "confirmation";
    const [saved, activeLinks, wallets, progress] = await Promise.all([
      db.User.get(childId),
      db.ParentChildRelationship.filter(ownership,"-created_date",2),
      db.Wallet.filter({student_id:childId},"created_date",2),
      db.Progress.filter({student_id:childId},"created_date",2),
    ]);
    if (saved.id!==childId || saved.linked_parent_id!==parent.id || activeLinks.length!==1 || wallets.length!==1 || progress.length!==1 ||
        !saved.student_id || !saved.username || !saved.profile_completed || !saved.pin_hash || saved.pin_enabled!==true) {
      throw new Error("Missing durable receipt");
    }
    const pinCheck = await verifySecret(pin,saved.pin_hash);
    if (saved.nickname!==nickname || saved.education_level!==grade || !pinCheck.valid) {
      return reply({ success:false,error:"Profil ini sudah disimpan. Semak Anak Saya sebelum membuat perubahan atau menambah profil baharu." },409);
    }

    // Preserve the legacy index, but the active relationship remains the source of truth.
    if (!parent.linked_student_ids?.includes(childId)) {
      await db.User.updateMany({id:parent.id},{$addToSet:{linked_student_ids:childId}}).catch(()=>null);
    }
    return reply({success:true,profile_ready:true,student:{
      id:saved.id,nickname:saved.nickname,full_name:saved.full_name,username:saved.username,student_id:saved.student_id,
      education_level:saved.education_level,selected_avatar:saved.selected_avatar,avatar_emoji:saved.avatar_emoji,
      selected_creature:saved.selected_creature,pin_ready:true,
    }});
  } catch (error: any) {
    console.warn("createChildAccount could not confirm",stage,error?.name);
    return reply({ success:false,error:"Profil belum dapat disahkan. Cuba Simpan Profil Anak sekali lagi, atau semak Anak Saya." },503);
  }
}
