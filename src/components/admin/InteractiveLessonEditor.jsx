// src/components/admin/InteractiveLessonEditor.jsx
// Editor Lengkap 8 Blok KSSR v2.0 — Menyunting semua medan sebenar:
// STORY_HOOK, LEARNING_OBJECTIVE, CONCEPT_CPA, WORKED_EXAMPLE,
// INTERACTIVE_PRACTICE, KNOWLEDGE_CHECK (stem + correct_index),
// KEY_TAKEAWAY (summary_points + memory_tip + flashcards), MISSION_COMPLETE.

import React, { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  FileText,
  Gamepad2,
  HelpCircle,
  CheckCircle2,
  Plus,
  Trash2,
  PenTool,
  Save
} from "lucide-react";

const TABS = [
  { id: "story", label: "1. Kisah & Objektif", icon: BookOpen },
  { id: "cpa", label: "2. Nota CPA", icon: FileText },
  { id: "example", label: "3. Contoh", icon: PenTool },
  { id: "practice", label: "4. Latihan", icon: Gamepad2 },
  { id: "quiz", label: "5. Kuiz & Rumusan", icon: HelpCircle }
];

const SUPPORTED_WIDGET_OPTIONS = [
  { value: "base_ten_blocks", label: "Blok Asas 10 (Puluh & Sa)" },
  { value: "number_scale", label: "Timbangan Perbandingan Nombor" },
  { value: "fraction_slicer", label: "Pemotong Pecahan (1/2, 1/4, 3/4)" },
  { value: "drag_and_drop", label: "Aktiviti Isih Kumpulan (Drag & Drop)" },
  { value: "matching_cards", label: "Kad Padanan Istilah" },
  { value: "quiz_wheel", label: "Roda Cabaran Soalan" },
  { value: "sentence_builder", label: "Pembina Ayat" }
];

const inputClass =
  "w-full bg-[#0B1210] border border-[#243630] focus:border-[#34D399] rounded-xl px-3.5 py-2.5 text-sm text-[#ECF4F0] placeholder:text-[#5B7268] outline-none transition-colors";
const labelClass = "text-xs font-semibold text-[#9EB5AA] block mb-1.5";

function normalizeEditableLesson(raw) {
  if (!raw) return null;
  const copy = JSON.parse(JSON.stringify(raw));
  if (!Array.isArray(copy.blocks)) copy.blocks = [];
  return copy;
}

export default function InteractiveLessonEditor({ lesson, onChange, onSave }) {
  const [activeTab, setActiveTab] = useState("story");
  const [draft, setDraft] = useState(() => normalizeEditableLesson(lesson));
  const [savedToast, setSavedToast] = useState(false);

  // Sync when parent loads a different lesson id
  const incomingId = lesson?.id || lesson?.meta?.sp_code || lesson?.metadata?.sp_code || "";
  useEffect(() => {
    setDraft(normalizeEditableLesson(lesson));
  }, [incomingId, lesson]);

  const commit = (nextDraft) => {
    setDraft(nextDraft);
    if (onChange) onChange(nextDraft);
  };

  const getBlockIndex = (type) => {
    if (!draft?.blocks) return -1;
    return draft.blocks.findIndex((b) => b.block_type === type);
  };

  const getBlockContent = (type) => {
    const idx = getBlockIndex(type);
    if (idx === -1) return {};
    return draft.blocks[idx].content || draft.blocks[idx].payload || {};
  };

  const updateBlockContent = (type, updater) => {
    if (!draft) return;
    const next = JSON.parse(JSON.stringify(draft));
    let idx = next.blocks.findIndex((b) => b.block_type === type);
    if (idx === -1) {
      next.blocks.push({
        block_order: next.blocks.length + 1,
        block_type: type,
        title: type,
        status: "filled",
        content: {}
      });
      idx = next.blocks.length - 1;
    }
    const current = next.blocks[idx].content || next.blocks[idx].payload || {};
    const updated = typeof updater === "function" ? updater(current) : { ...current, ...updater };
    next.blocks[idx].content = updated;
    if (next.blocks[idx].payload) next.blocks[idx].payload = updated;
    commit(next);
  };

  const updateMeta = (key, value) => {
    if (!draft) return;
    const next = JSON.parse(JSON.stringify(draft));
    if (!next.meta) next.meta = {};
    next.meta[key] = value;
    if (next.metadata) next.metadata[key] = value;
    commit(next);
  };

  const storyContent = useMemo(() => getBlockContent("STORY_HOOK"), [draft]);
  const objContent = useMemo(() => getBlockContent("LEARNING_OBJECTIVE"), [draft]);
  const cpaContent = useMemo(() => getBlockContent("CONCEPT_CPA"), [draft]);
  const exampleContent = useMemo(() => getBlockContent("WORKED_EXAMPLE"), [draft]);
  const practiceContent = useMemo(() => getBlockContent("INTERACTIVE_PRACTICE"), [draft]);
  const quizContent = useMemo(() => getBlockContent("KNOWLEDGE_CHECK"), [draft]);
  const takeawayContent = useMemo(() => getBlockContent("KEY_TAKEAWAY"), [draft]);
  const completeContent = useMemo(() => getBlockContent("MISSION_COMPLETE"), [draft]);

  const handleSaveClick = () => {
    if (onSave) onSave(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  if (!draft) {
    return (
      <div className="p-8 bg-[#121C19] border border-[#1F2E29] rounded-2xl text-center text-sm text-[#8CA398]">
        Pilih atau jana satu pelajaran terlebih dahulu untuk mula menyunting.
      </div>
    );
  }

  const meta = draft.meta || draft.metadata || {};
  const questions = Array.isArray(quizContent.questions) ? quizContent.questions : [];
  const solutionSteps = Array.isArray(exampleContent.solution_steps) ? exampleContent.solution_steps : [];
  const summaryPoints = Array.isArray(takeawayContent.summary_points) ? takeawayContent.summary_points : [];
  const flashcards = Array.isArray(takeawayContent.flashcards) ? takeawayContent.flashcards : [];
  const seedData = practiceContent.seed_data || {};

  return (
    <div className="bg-[#121C19] border border-[#1F2E29] rounded-2xl overflow-hidden text-left">
      {/* Bar atas editor */}
      <div className="px-5 py-4 border-b border-[#1F2E29] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#8CA398]">
            <span>{meta.subject || "Matematik"}</span>
            <span aria-hidden="true">·</span>
            <span>{meta.grade || "Tahun 1"}</span>
            {meta.sp_code && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#34D399]">SP {meta.sp_code}</span>
              </>
            )}
          </div>
          <h3 className="text-base font-bold text-[#F0F7F4] truncate">
            {meta.title || meta.topic || "Sunting Nota Pelajaran"}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          className="px-4 py-2 rounded-xl bg-[#0F5132] hover:bg-[#146C43] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          {savedToast ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {savedToast ? "Perubahan Disimpan" : "Simpan Draf"}
        </button>
      </div>

      {/* Tab navigasi 5 bahagian */}
      <div className="px-4 pt-3 pb-2 border-b border-[#1F2E29] flex flex-wrap gap-1.5 bg-[#0E1714]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                isActive
                  ? "bg-[#1A2D25] text-[#ECF4F0] border border-[#2D4A3E]"
                  : "text-[#8CA398] hover:text-[#ECF4F0] border border-transparent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Kandungan tab aktif */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* TAB 1: KISAH & OBJEKTIF */}
        {activeTab === "story" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Tajuk Pelajaran Murid</label>
                <input
                  type="text"
                  value={meta.title || ""}
                  onChange={(e) => updateMeta("title", e.target.value)}
                  className={inputClass}
                  placeholder="Contoh: Kenali Nilai Tempat Puluh dan Sa"
                />
              </div>
              <div>
                <label className={labelClass}>Tahap Penguasaan PBD (TP)</label>
                <select
                  value={objContent.tp_badge || meta.tp_level || "TP3"}
                  onChange={(e) => {
                    updateMeta("tp_level", e.target.value);
                    updateBlockContent("LEARNING_OBJECTIVE", { tp_badge: e.target.value });
                  }}
                  className={inputClass}
                >
                  {["TP1", "TP2", "TP3", "TP4", "TP5", "TP6"].map((tp) => (
                    <option key={tp} value={tp}>
                      {tp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Objektif Pembelajaran ("Selepas pelajaran ini, saya boleh...")</label>
              <textarea
                rows={2}
                value={objContent.i_can_statement || ""}
                onChange={(e) =>
                  updateBlockContent("LEARNING_OBJECTIVE", { i_can_statement: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="pt-2 border-t border-[#1F2E29] space-y-4">
              <h4 className="text-xs font-bold text-[#34D399]">Blok 1 · Kisah Permulaan</h4>
              <div>
                <label className={labelClass}>Teks Cerita Situasi Harian</label>
                <textarea
                  rows={3}
                  value={storyContent.story_text || ""}
                  onChange={(e) => updateBlockContent("STORY_HOOK", { story_text: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Cabaran / Panduan Membantu</label>
                <textarea
                  rows={2}
                  value={storyContent.help_continuation || ""}
                  onChange={(e) =>
                    updateBlockContent("STORY_HOOK", { help_continuation: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Dialog Maskot & Skrip Bacaan Suara (gunakan {"{student_name}"} untuk nama murid)</label>
                <textarea
                  rows={2}
                  value={storyContent.mascot_dialogue || ""}
                  onChange={(e) =>
                    updateBlockContent("STORY_HOOK", {
                      mascot_dialogue: e.target.value,
                      tts_script: e.target.value
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NOTA CPA */}
        {activeTab === "cpa" && (
          <div className="space-y-5">
            {[
              { key: "concrete", heading: "Fasa 1 · Konkrit (Objek Sebenar)" },
              { key: "pictorial", heading: "Fasa 2 · Bergambar (Rajah & Visual)" },
              { key: "abstract", heading: "Fasa 3 · Abstrak (Simbol & Petua)" }
            ].map((phase) => {
              const pData = cpaContent[phase.key] || {};
              return (
                <div
                  key={phase.key}
                  className="p-4 bg-[#0E1714] border border-[#1F2E29] rounded-xl space-y-3"
                >
                  <h4 className="text-xs font-bold text-[#34D399]">{phase.heading}</h4>
                  <div>
                    <label className={labelClass}>Tajuk Fasa</label>
                    <input
                      type="text"
                      value={pData.title || ""}
                      onChange={(e) =>
                        updateBlockContent("CONCEPT_CPA", (curr) => ({
                          ...curr,
                          [phase.key]: { ...(curr[phase.key] || {}), title: e.target.value }
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Penerangan Nota Murid</label>
                    <textarea
                      rows={3}
                      value={pData.explanation || ""}
                      onChange={(e) =>
                        updateBlockContent("CONCEPT_CPA", (curr) => ({
                          ...curr,
                          [phase.key]: { ...(curr[phase.key] || {}), explanation: e.target.value }
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  {phase.key === "abstract" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className={labelClass}>Istilah Penting KSSR</label>
                        <input
                          type="text"
                          value={pData.key_term || ""}
                          onChange={(e) =>
                            updateBlockContent("CONCEPT_CPA", (curr) => ({
                              ...curr,
                              abstract: { ...(curr.abstract || {}), key_term: e.target.value }
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Definisi Ringkas</label>
                        <input
                          type="text"
                          value={pData.key_definition || ""}
                          onChange={(e) =>
                            updateBlockContent("CONCEPT_CPA", (curr) => ({
                              ...curr,
                              abstract: { ...(curr.abstract || {}), key_definition: e.target.value }
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: CONTOH TERBIMBING */}
        {activeTab === "example" && (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Soalan Contoh</label>
              <textarea
                rows={2}
                value={exampleContent.problem_statement || ""}
                onChange={(e) =>
                  updateBlockContent("WORKED_EXAMPLE", { problem_statement: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#9EB5AA]">
                  Langkah Penyelesaian ({solutionSteps.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateBlockContent("WORKED_EXAMPLE", {
                      solution_steps: [...solutionSteps, "Langkah baharu..."]
                    })
                  }
                  className="text-xs font-semibold text-[#34D399] hover:text-[#6EE7B7] flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Langkah
                </button>
              </div>
              {solutionSteps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="w-7 h-9 rounded-lg bg-[#1A2D25] text-[#34D399] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => {
                      const nextSteps = [...solutionSteps];
                      nextSteps[idx] = e.target.value;
                      updateBlockContent("WORKED_EXAMPLE", { solution_steps: nextSteps });
                    }}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextSteps = solutionSteps.filter((_, i) => i !== idx);
                      updateBlockContent("WORKED_EXAMPLE", { solution_steps: nextSteps });
                    }}
                    className="p-2.5 text-[#8CA398] hover:text-[#F87171] rounded-lg"
                    aria-label="Buang langkah"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className={labelClass}>Kesilapan Lazim Murid</label>
                <textarea
                  rows={3}
                  value={exampleContent.common_mistake || ""}
                  onChange={(e) =>
                    updateBlockContent("WORKED_EXAMPLE", { common_mistake: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Cara Semakan / Penalaran Betul</label>
                <textarea
                  rows={3}
                  value={exampleContent.correct_reasoning || ""}
                  onChange={(e) =>
                    updateBlockContent("WORKED_EXAMPLE", { correct_reasoning: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LATIHAN INTERAKTIF */}
        {activeTab === "practice" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Jenis Widget Interaktif</label>
                <select
                  value={practiceContent.widget_type || "drag_and_drop"}
                  onChange={(e) =>
                    updateBlockContent("INTERACTIVE_PRACTICE", { widget_type: e.target.value })
                  }
                  className={inputClass}
                >
                  {SUPPORTED_WIDGET_OPTIONS.map((w) => (
                    <option key={w.value} value={w.value}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Arahan Aktiviti Murid</label>
                <input
                  type="text"
                  value={practiceContent.instruction || ""}
                  onChange={(e) =>
                    updateBlockContent("INTERACTIVE_PRACTICE", { instruction: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* Konfigurasi ringkas mengikut jenis widget */}
            {practiceContent.widget_type === "base_ten_blocks" && (
              <div>
                <label className={labelClass}>Nombor Sasaran (10–99)</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={seedData.target_number ?? 34}
                  onChange={(e) =>
                    updateBlockContent("INTERACTIVE_PRACTICE", {
                      seed_data: { ...seedData, target_number: Number(e.target.value) || 10 }
                    })
                  }
                  className={inputClass}
                />
              </div>
            )}

            {practiceContent.widget_type === "fraction_slicer" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Pecahan Sasaran (KSSR Tahun 1)</label>
                  <select
                    value={seedData.target_fraction || "1/4"}
                    onChange={(e) =>
                      updateBlockContent("INTERACTIVE_PRACTICE", {
                        seed_data: { ...seedData, target_fraction: e.target.value }
                      })
                    }
                    className={inputClass}
                  >
                    <option value="1/2">1/2 (Satu perdua)</option>
                    <option value="1/4">1/4 (Satu perempat)</option>
                    <option value="2/4">2/4 (Dua perempat)</option>
                    <option value="3/4">3/4 (Tiga perempat)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Bentuk</label>
                  <select
                    value={seedData.shape_type || "circle"}
                    onChange={(e) =>
                      updateBlockContent("INTERACTIVE_PRACTICE", {
                        seed_data: { ...seedData, shape_type: e.target.value }
                      })
                    }
                    className={inputClass}
                  >
                    <option value="circle">Bulatan</option>
                    <option value="rectangle">Segi Empat Tepat</option>
                  </select>
                </div>
              </div>
            )}

            {practiceContent.widget_type === "number_scale" && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Nilai Kiri</label>
                  <input
                    type="number"
                    value={seedData.left_val ?? 8}
                    onChange={(e) =>
                      updateBlockContent("INTERACTIVE_PRACTICE", {
                        seed_data: { ...seedData, left_val: Number(e.target.value) || 0 }
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nilai Kanan</label>
                  <input
                    type="number"
                    value={seedData.right_val ?? 5}
                    onChange={(e) =>
                      updateBlockContent("INTERACTIVE_PRACTICE", {
                        seed_data: { ...seedData, right_val: Number(e.target.value) || 0 }
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hubungan Betul</label>
                  <select
                    value={seedData.correct_relation || "GREATER_THAN"}
                    onChange={(e) =>
                      updateBlockContent("INTERACTIVE_PRACTICE", {
                        seed_data: { ...seedData, correct_relation: e.target.value }
                      })
                    }
                    className={inputClass}
                  >
                    <option value="GREATER_THAN">Lebih Besar (&gt;)</option>
                    <option value="LESS_THAN">Lebih Kecil (&lt;)</option>
                    <option value="EQUAL">Sama Dengan (=)</option>
                  </select>
                </div>
              </div>
            )}

            {!["base_ten_blocks", "fraction_slicer", "number_scale"].includes(
              practiceContent.widget_type
            ) && (
              <div>
                <label className={labelClass}>Data Konfigurasi Aktiviti (JSON)</label>
                <textarea
                  rows={8}
                  value={JSON.stringify(seedData, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      updateBlockContent("INTERACTIVE_PRACTICE", { seed_data: parsed });
                    } catch {
                      // Ignore incomplete JSON while typing
                    }
                  }}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 5: KUIZ PBD & RUMUSAN */}
        {activeTab === "quiz" && (
          <div className="space-y-6">
            {/* Bahagian Kuiz */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#34D399]">
                  Blok 6 · Soalan Kuiz PBD ({questions.length} soalan)
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    updateBlockContent("KNOWLEDGE_CHECK", {
                      questions: [
                        ...questions,
                        {
                          stem: "Soalan baharu...",
                          options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
                          correct_index: 0,
                          explanation: "Penerangan jawapan betul.",
                          tp_level: meta.tp_level || "TP2"
                        }
                      ]
                    })
                  }
                  className="text-xs font-semibold text-[#34D399] hover:text-[#6EE7B7] flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Soalan
                </button>
              </div>

              {questions.map((q, qIdx) => {
                const opts = Array.isArray(q.options) ? q.options : ["", "", "", ""];
                const corrIdx = typeof q.correct_index === "number" ? q.correct_index : 0;

                const updateQuestion = (patch) => {
                  const nextQs = [...questions];
                  nextQs[qIdx] = { ...nextQs[qIdx], ...patch };
                  updateBlockContent("KNOWLEDGE_CHECK", { questions: nextQs });
                };

                return (
                  <div
                    key={qIdx}
                    className="p-4 bg-[#0E1714] border border-[#1F2E29] rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#ECF4F0]">
                        Soalan {qIdx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <select
                          value={q.tp_level || "TP2"}
                          onChange={(e) => updateQuestion({ tp_level: e.target.value })}
                          className="bg-[#0B1210] border border-[#243630] rounded-lg px-2 py-1 text-xs text-[#9EB5AA]"
                        >
                          {["TP1", "TP2", "TP3", "TP4", "TP5", "TP6"].map((tp) => (
                            <option key={tp} value={tp}>
                              {tp}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const nextQs = questions.filter((_, i) => i !== qIdx);
                            updateBlockContent("KNOWLEDGE_CHECK", { questions: nextQs });
                          }}
                          className="p-1.5 text-[#8CA398] hover:text-[#F87171]"
                          aria-label="Padam soalan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={q.stem || q.question || ""}
                      onChange={(e) => updateQuestion({ stem: e.target.value })}
                      className={inputClass}
                      placeholder="Tulis soalan di sini..."
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {opts.map((opt, optIdx) => {
                        const isCorr = optIdx === corrIdx;
                        return (
                          <div key={optIdx} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQuestion({ correct_index: optIdx })}
                              className={`w-8 h-9 rounded-lg text-xs font-bold shrink-0 border transition-colors ${
                                isCorr
                                  ? "bg-[#0F5132] border-[#34D399] text-white"
                                  : "bg-[#0B1210] border-[#243630] text-[#8CA398] hover:border-[#34D399]"
                              }`}
                              title="Tandakan sebagai jawapan betul"
                            >
                              {String.fromCharCode(65 + optIdx)}
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...opts];
                                nextOpts[optIdx] = e.target.value;
                                updateQuestion({ options: nextOpts });
                              }}
                              className={inputClass}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <label className={labelClass}>Penerangan Jawapan Betul</label>
                      <input
                        type="text"
                        value={q.explanation || ""}
                        onChange={(e) => updateQuestion({ explanation: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bahagian Rumusan & Kad Imbas */}
            <div className="pt-4 border-t border-[#1F2E29] space-y-4">
              <h4 className="text-xs font-bold text-[#34D399]">
                Blok 7 & 8 · Rumusan, Petua Ingatan & Lencana
              </h4>

              <div className="space-y-2">
                <label className={labelClass}>Isi Rumusan Utama</label>
                {summaryPoints.map((pt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const nextPts = [...summaryPoints];
                      nextPts[idx] = e.target.value;
                      updateBlockContent("KEY_TAKEAWAY", { summary_points: nextPts });
                    }}
                    className={inputClass}
                  />
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Petua Ingatan Pantas</label>
                  <input
                    type="text"
                    value={takeawayContent.memory_tip || ""}
                    onChange={(e) =>
                      updateBlockContent("KEY_TAKEAWAY", { memory_tip: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nama Lencana Tamat Pelajaran</label>
                  <input
                    type="text"
                    value={completeContent.badge_name || ""}
                    onChange={(e) =>
                      updateBlockContent("MISSION_COMPLETE", { badge_name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {flashcards.length > 0 && (
                <div className="space-y-2">
                  <label className={labelClass}>Kad Imbas ({flashcards.length})</label>
                  {flashcards.map((fc, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={fc.term || ""}
                        onChange={(e) => {
                          const nextFc = [...flashcards];
                          nextFc[idx] = { ...nextFc[idx], term: e.target.value };
                          updateBlockContent("KEY_TAKEAWAY", { flashcards: nextFc });
                        }}
                        className={inputClass}
                        placeholder="Istilah"
                      />
                      <input
                        type="text"
                        value={fc.definition || ""}
                        onChange={(e) => {
                          const nextFc = [...flashcards];
                          nextFc[idx] = { ...nextFc[idx], definition: e.target.value };
                          updateBlockContent("KEY_TAKEAWAY", { flashcards: nextFc });
                        }}
                        className={inputClass}
                        placeholder="Maksud"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
