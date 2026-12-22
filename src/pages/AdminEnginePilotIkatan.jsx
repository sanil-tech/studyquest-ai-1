// src/pages/AdminEnginePilotIkatan.jsx
// Admin-only Preview route for Pilot B (Ikatan Nombor KP2027 · SK 1.2 · SP 1.2.1).
// Uses build-time zero-key public JSON spec, client-safe Leda manifest (109 clips),
// and invokes the server-authoritative admin-only `engineAdminPreviewCheck` function
// (returning post-answer `reasonAudio` ONLY upon verified correct grading).
import React, { useCallback } from "react";
import { Navigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import LearningEngineShell from "@/components/engine/LearningEngineShell";
import {
  IKATAN_NOMBOR_CLIENT_SPEC,
  IKATAN_RECORDED_CLIPS,
} from "@/data/engine/ikatanNomborKp2027Spec.mjs";

function isStrictPlatformAdmin(user) {
  if (!user || user.is_child_account === true || user.account_locked === true) return false;
  if (String(user.role ?? "").trim().toLowerCase() !== "admin") return false;
  if (user.is_admin === false) return false;
  const appRole = String(user.app_role ?? "").trim().toLowerCase();
  if (appRole && appRole !== "admin") return false;
  return true;
}

export default function AdminEnginePilotIkatan() {
  const { user, isAuthenticated } = useAuth();

  const handlePreviewCheck = useCallback(async (q, choice, idx, attempt) => {
    const payload = {
      mission_id: IKATAN_NOMBOR_CLIENT_SPEC.meta.missionId,
      question_id: q.id,
      choice_value: choice?.value,
      attempt,
    };

    // Hosted/production builds ALWAYS verify on the server-authoritative admin endpoint
    // (protected by server-side auth.me() + platform role === "admin" check; zero DB mutations).
    if (!import.meta.env.DEV || import.meta.env.VITE_BASE44_APP_ID) {
      const response = await base44.functions.invoke("engineAdminPreviewCheck", payload);
      const data = response?.data ?? response;
      if (!data || data.success !== true) {
        throw new Error(data?.error || "Semakan pratonton pelayan gagal.");
      }
      return {
        correct: Boolean(data.correct),
        reason: data.reason ?? null,
        reasonAudio: data.reasonAudio ?? null,
        resolvedDiagram: data.resolvedDiagram ?? null,
        hint: data.hint ?? null,
        hintAudio: data.hintAudio ?? null,
        helperDiagram: data.helperDiagram ?? null,
      };
    }

    // Offline local `vite dev` fallback only — dead-code-eliminated in production builds.
    if (import.meta.env.DEV) {
      const { previewCheckIkatanChoice } = await import(
        "@/data/engine/adminPreviewFixtures/ikatanPreviewAdapter.mjs"
      );
      return previewCheckIkatanChoice(q, choice, idx, attempt);
    }

    throw new Error("Semakan pelayan diperlukan pada binaan terhos.");
  }, []);

  if (!isAuthenticated || !isStrictPlatformAdmin(user)) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-2">
      <div
        role="note"
        data-qa-preview-banner="true"
        className="mx-auto max-w-4xl rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-950"
      >
        <strong>Draf QA · Audio S329C Lengkap (137/137 klip Leda aktif · mod ketat allowMissingClips=false) · Tiada ganjaran</strong>{" "}
        — Pilot B Ikatan Nombor KP2027 (semakan audio/visual manusia PO diperlukan; baca sahaja tanpa perubahan data murid).
      </div>
      <LearningEngineShell
        spec={IKATAN_NOMBOR_CLIENT_SPEC}
        recorded={IKATAN_RECORDED_CLIPS}
        allowMissingClips={false}
        mode="preview"
        onValidateChoice={handlePreviewCheck}
      />
    </div>
  );
}
