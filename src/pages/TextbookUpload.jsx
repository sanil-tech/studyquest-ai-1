import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Trash2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import BrandMark from "@/components/BrandMark";

const FORM_LEVELS = [
  "All Levels", "Standard 1", "Standard 2", "Standard 3",
  "Standard 4", "Standard 5", "Standard 6",
  "Form 1", "Form 2", "Form 3", "Form 4", "Form 5",
];

export default function TextbookUpload() {
  const [subjects, setSubjects] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [formLevel, setFormLevel] = useState("All Levels");

  const [lessonJson, setLessonJson] = useState(`{
  "lesson_markdown": "",
  "summary": "",
  "keywords": []
}`);

  const { toast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const subs = await base44.entities.Subject.list();
      const les = await base44.entities.Lesson.list("-created_date", 50);

      setSubjects(subs || []);
      setLessons(les || []);
    } catch (err) {
      toast({
        title: "Gagal memuatkan data",
        description: err.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpload = async () => {
    if (!title || !subjectId) {
      toast({ title: "Sila lengkapkan tajuk dan subjek", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const user = await base44.auth.me();
      const subject = subjects.find(s => s.id === subjectId);

      let parsed;
      try {
        parsed = JSON.parse(lessonJson);
      } catch {
        toast({
          title: "Format JSON tidak sah",
          variant: "destructive"
        });
        return;
      }

      await base44.entities.Lesson.create({
        title,
        subject_id: subjectId,
        subject_name: subject?.name || "",
        form_level: formLevel,
        lesson_json: JSON.stringify(parsed),
        created_by: user.id
      });

      toast({ title: "Rujukan berjaya disimpan" });

      setTitle("");
      setSubjectId("");
      setFormLevel("All Levels");
      setLessonJson(`{
  "lesson_markdown": "",
  "summary": "",
  "keywords": []
}`);

      await loadData();

    } catch (err) {
      toast({
        title: "Gagal menyimpan",
        description: err.message,
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await base44.entities.Lesson.delete(id);
      setLessons(prev => prev.filter(l => l.id !== id));
      toast({ title: "Rekod dipadam" });
    } catch (err) {
      toast({
        title: "Gagal memadam",
        description: err.message,
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] font-body pb-16">
      <header className="bg-white/95 border-b border-[#DEE3D8] backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              aria-label="Kembali ke Papan Pentadbir"
              className="p-2 rounded-lg text-[#586D65] hover:text-[#10261F] hover:bg-[#EFF4F0] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <BrandMark variant="light" subtitle="Muat Naik Buku Teks" />
          </div>

          <Link
            to="/admin/content-studio"
            className="text-xs font-semibold text-[#133E30] hover:underline whitespace-nowrap"
          >
            Buka Studio Kandungan
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#10261F]">
            Import Rujukan Buku Teks
          </h1>
          <p className="text-sm text-[#586D65] mt-1">
            Muat naik kandungan rujukan JSON untuk memperkaya pustaka subjek KSSR &amp; KSSM.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 text-[#133E30] animate-spin" />
          </div>
        ) : (
          <>
            <div className="bg-white p-6 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#3C544B]">Tajuk Rujukan</Label>
                <Input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Contoh: Matematik Tahun 1 — Nombor Bulat"
                  className="bg-[#F7F8F4] border-[#DEE3D8] focus:border-[#133E30] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#3C544B]">Subjek</Label>
                  <Select value={subjectId} onValueChange={setSubjectId}>
                    <SelectTrigger className="bg-[#F7F8F4] border-[#DEE3D8] rounded-xl">
                      <SelectValue placeholder="Pilih subjek" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map(s => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#3C544B]">Tahap / Tingkatan</Label>
                  <Select value={formLevel} onValueChange={setFormLevel}>
                    <SelectTrigger className="bg-[#F7F8F4] border-[#DEE3D8] rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FORM_LEVELS.map(l => (
                        <SelectItem key={l} value={l}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#3C544B]">Kandungan JSON Pelajaran</Label>
                <textarea
                  className="w-full bg-[#F7F8F4] border border-[#DEE3D8] focus:border-[#133E30] outline-none p-3 rounded-xl h-44 text-xs font-mono text-[#10261F]"
                  value={lessonJson}
                  onChange={e => setLessonJson(e.target.value)}
                />
              </div>

              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl"
              >
                {uploading ? "Menyimpan..." : "Simpan Rujukan Pelajaran"}
              </Button>
            </div>

            <div className="bg-white border border-[#DEE3D8] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <div className="px-5 py-4 border-b border-[#E6EBE1] flex items-center justify-between">
                <h2 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#133E30]" />
                  Senarai Rekod Pelajaran ({lessons.length})
                </h2>
              </div>

              {lessons.length === 0 ? (
                <p className="text-sm text-[#586D65] py-10 text-center">
                  Tiada rekod pelajaran buat masa ini.
                </p>
              ) : (
                <div className="divide-y divide-[#E6EBE1]">
                  {lessons.map(l => (
                    <div
                      key={l.id}
                      className="px-5 py-3.5 flex justify-between items-center gap-4 hover:bg-[#F7F8F4] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#10261F] truncate">{l.title || l.topic_name || "Tanpa Tajuk"}</p>
                        <p className="text-xs text-[#586D65]">
                          {l.subject_name || "Subjek"} · {l.form_level || l.year_level || "Semua Tahap"}
                        </p>
                      </div>

                      <Button
                        onClick={() => handleDelete(l.id)}
                        variant="outline"
                        size="sm"
                        className="border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                        Padam
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}