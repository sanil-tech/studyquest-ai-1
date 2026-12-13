import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { verifyStudentAccess, verifySecret, extractChildToken } from '../../shared/authGuard.ts';

import { needsGuardianForProfileEdit, childProfileUpdateResult } from '../../shared/childProfileSettings.mjs';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole || base44;

    const authUser = await base44.auth.me().catch(() => null);
    const body = await req.json().catch(() => ({}));

    // Normalize child ID input
    let rawId = body.child_id || body.childId;
    if (typeof rawId === 'object' && rawId !== null) {
      rawId = rawId.id || rawId.student_id || rawId.username;
    }

    let requestedId = rawId ? String(rawId).trim() : "";

    if (!requestedId && authUser && authUser.app_role === "student") {
      requestedId = authUser.id;
    }

    let targetUser: any = null;

    if (requestedId) {
      targetUser = await db.entities.User.get(requestedId).catch(() => null);
    }
    if (!targetUser && requestedId) {
      const matchByCode = await db.entities.User.filter({ student_id: requestedId }).catch(() => []);
      if (matchByCode && matchByCode.length > 0) targetUser = matchByCode[0];
    }
    if (!targetUser && requestedId) {
      const matchByUsername = await db.entities.User.filter({ username: requestedId }).catch(() => []);
      if (matchByUsername && matchByUsername.length > 0) targetUser = matchByUsername[0];
    }
    if (!targetUser && !requestedId && authUser && authUser.app_role === "parent") {
      const rels = await db.entities.ParentChildRelationship.filter({
        parent_id: authUser.id,
        status: "active"
      }).catch(() => []);

      if (rels && rels.length > 0) {
        const childPk = rels[0].child_id || rels[0].student_id;
        if (childPk) targetUser = await db.entities.User.get(childPk).catch(() => null);
      }
    }

    if (!targetUser || !targetUser.id) {
      return Response.json(
        { success: false, error: 'Profil murid tidak ditemui di pangkalan data.' },
        { status: 404 }
      );
    }

    // Strict authorization check: Base44 session (owner/linked parent/admin), signed child token, or explicit PIN verification
    const access = await verifyStudentAccess(req, base44, db, targetUser.id, body);
    if (!access.authorized) {
      let pinAuthorized = false;
      if (body.verify_pin) {
        const pinCheck = await verifySecret(
          String(body.verify_pin),
          targetUser.pin_hash,
          targetUser.child_login_pin,
          "pin"
        );
        pinAuthorized = pinCheck.valid;
      }
      if (!pinAuthorized) {
        return access.errorResponse || Response.json(
          { success: false, error: 'Pengesahan gagal. Akses dinafikan.' },
          { status: 403 }
        );
      }
    }

    const actualChildId = targetUser.id;

    // Authorize: if authUser exists, check relationship; if not (child PIN login), trust child_id
    if (authUser) {
      let isAuthorized = authUser.id === actualChildId || authUser.app_role === "parent";

      if (!isAuthorized) {
        const rels = await db.entities.ParentChildRelationship.filter({
          parent_id: authUser.id,
          child_id: actualChildId
        }).catch(() => []);

        if (rels && rels.length > 0) isAuthorized = true;
      }

      if (!isAuthorized) {
        return Response.json(
          { success: false, error: 'Anda tidak mempunyai kebenaran untuk mengemaskini profil ini.' },
          { status: 403 }
        );
      }
    }

    const role = String(access.actor?.app_role || access.actor?.role || "").toLowerCase();
    const guardian = Boolean(access.authorized && authUser?.id && ["parent", "admin"].includes(role));
    const inChildMode = Boolean(extractChildToken(req, body));
    if (needsGuardianForProfileEdit({ managed: targetUser.is_child_account === true || inChildMode,
      guardian, inChildMode, body })) {
      return Response.json({
        success: false, error: "Maklumat rasmi dan foto hanya boleh diubah oleh penjaga dalam Portal Ibu Bapa."
      }, { status: 403 });
    }

    // Build sanitized update payload
    const updateFields: Record<string, any> = {};

    if (body.nickname !== undefined && body.nickname !== null && String(body.nickname).trim() !== "") {
      updateFields.nickname = String(body.nickname).trim();
    }
    if (body.full_name || body.fullName) {
      updateFields.full_name = String(body.full_name || body.fullName).trim();
    }
    if (body.education_level || body.grade || body.school_year) {
      const eduLevel = String(body.education_level || body.grade || body.school_year).trim();
      updateFields.education_level = eduLevel;
      updateFields.school_year = eduLevel;
    }
    if (Object.hasOwn(body, "school_name") || Object.hasOwn(body, "school")) {
      updateFields.school_name = String(body.school_name ?? body.school ?? "").trim();
    }
    if (body.selected_avatar || body.selectedAvatar) {
      const avatarVal = body.selected_avatar || body.selectedAvatar;
      updateFields.selected_avatar = avatarVal;
      updateFields.avatar_emoji = avatarVal;
      if (body.clear_profile_picture === true) {
        updateFields.profile_picture_url = "";
      }
    }
    if (Object.hasOwn(body, "profile_picture_url")) {
      updateFields.profile_picture_url = body.profile_picture_url == null ? "" : String(body.profile_picture_url);
    }
    if (body.selected_creature !== undefined && body.selected_creature !== null) {
      updateFields.selected_creature = String(body.selected_creature);
    }
    if (body.owned_avatar_items !== undefined && body.owned_avatar_items !== null) {
      updateFields.owned_avatar_items = String(body.owned_avatar_items);
    }
    if (body.equipped_avatar_items !== undefined && body.equipped_avatar_items !== null) {
      updateFields.equipped_avatar_items = String(body.equipped_avatar_items);
    }
    if (body.gender !== undefined && body.gender !== null) {
      updateFields.gender = String(body.gender);
    }
    if (Object.hasOwn(body, "date_of_birth") || Object.hasOwn(body, "dateOfBirth")) {
      updateFields.date_of_birth = String(body.date_of_birth ?? body.dateOfBirth ?? "").trim();
    }
    if (body.state !== undefined && body.state !== null) {
      updateFields.state = String(body.state).trim();
    }
    if (body.district !== undefined && body.district !== null) {
      updateFields.district = String(body.district).trim();
    }
    if (body.class_name !== undefined && body.class_name !== null) {
      updateFields.class_name = String(body.class_name).trim();
    }
    if (body.country !== undefined && body.country !== null) {
      updateFields.country = String(body.country).trim();
    }

    if (Object.keys(updateFields).length === 0) {
      return Response.json(
        { success: false, error: 'Tiada maklumat baharu dihantar untuk dikemaskini.' },
        { status: 400 }
      );
    }

    // Update User record
    const updatedUser = await db.entities.User.update(actualChildId, updateFields);

    // Sync: ParentChildRelationship
    try {
      const matchingRels = await db.entities.ParentChildRelationship.filter({ child_id: actualChildId }).catch(() => []);
      for (const rel of matchingRels) {
        const existingProfile = rel.profile || {};
        const newProfile = {
          full_name: updateFields.full_name || existingProfile.full_name || updatedUser.full_name || updatedUser.nickname || "",
          nickname: updateFields.nickname || existingProfile.nickname || updatedUser.nickname || "",
          education_level: updateFields.education_level || existingProfile.education_level || updatedUser.education_level || updatedUser.school_year || "",
          selected_avatar: updateFields.selected_avatar || existingProfile.selected_avatar || updatedUser.selected_avatar || updatedUser.avatar_emoji || "",
          username: updatedUser.username || existingProfile.username || ""
        };

        await db.entities.ParentChildRelationship.update(rel.id, {
          profile: newProfile
        }).catch(() => null);
      }
    } catch (relErr) {
      console.warn('ParentChildRelationship profile sync skipped:', relErr);
    }

    // Sync: LinkRequest
    try {
      const linkRequests = await db.entities.LinkRequest.filter({ student_id: actualChildId }).catch(() => []);
      for (const lr of linkRequests) {
        const existingProfile = lr.student_profile || {};
        const updatedProfile = {
          full_name: updateFields.full_name || existingProfile.full_name || updatedUser.full_name || updatedUser.nickname || "",
          nickname: updateFields.nickname || existingProfile.nickname || updatedUser.nickname || "",
          education_level: updateFields.education_level || existingProfile.education_level || updatedUser.education_level || updatedUser.school_year || "",
          selected_avatar: updateFields.selected_avatar || existingProfile.selected_avatar || updatedUser.selected_avatar || updatedUser.avatar_emoji || "",
          username: updatedUser.username || existingProfile.username || "",
          student_id: updatedUser.student_id || existingProfile.student_id || ""
        };

        await db.entities.LinkRequest.update(lr.id, {
          student_name: updateFields.nickname || updateFields.full_name || lr.student_name,
          student_profile: updatedProfile
        }).catch(() => null);
      }
    } catch (lrErr) {
      console.warn('LinkRequest profile sync skipped:', lrErr);
    }

    return Response.json({
      success: true,
      message: 'Profil anak berjaya dikemaskini!',
      user: childProfileUpdateResult(updatedUser, !inChildMode && (guardian || targetUser.is_child_account !== true))
    });

  } catch (error: any) {
    console.error('UpdateChildProfile Exception:', error);
    return Response.json(
      { success: false, error: error.message || 'Gagal mengemaskini profil anak di pangkalan data.' },
      { status: 500 }
    );
  }
});