// src/components/admin/LessonVideoField.jsx
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Save, Video, CheckCircle2 } from "lucide-react";

export default function LessonVideoField({ lessonVersionId, onSaveComplete }) {
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    base44.entities.LessonVersion.get(lessonVersionId)
      .then((v) => { if (active) setVideoUrl(v?.video_url || ""); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [lessonVersionId]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setErrorMsg("");
    try {
      await base44.entities.LessonVersion.update(lessonVersionId, { video_url: videoUrl.trim() });
      setSaved(true);
      onSaveComplete?.();
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setErrorMsg("Gagal menyimpan URL video.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-heading font-bold text-[#133E30]">
        <Video className="w-4 h-4" /> URL Video Pengajaran / Story Visual
      </div>
      <p className="text-xs text-[#586D65]">
        Tampal pautan video MP4 Firebase Storage atau pautan YouTube. Video ini akan dipaparkan secara automatik kepada murid.
      </p>
      <div className="flex gap-2">
        <Input
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://firebasestorage.googleapis.com/.../video.mp4 atau https://youtube.com/..."
          disabled={loading || saving}
          className="bg-white border-[#DEE3D8] text-[#10261F] placeholder:text-[#8C9E96]"
        />
        <Button
          onClick={handleSave}
          disabled={saving || loading}
          size="sm"
          className="shrink-0 bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-semibold whitespace-nowrap"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : saved ? <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-200" /> : <Save className="w-4 h-4 mr-1" />}
          {saving ? "Menyimpan..." : saved ? "Disimpan" : "Simpan"}
        </Button>
      </div>
      {errorMsg && (
        <p className="text-xs font-medium text-rose-700">{errorMsg}</p>
      )}
    </div>
  );
}