import test from "node:test";
import assert from "node:assert/strict";
import { studentStudyHistory } from "../src/lib/studentStudyHistory.mjs";
import { malaysiaRecordDateTime } from "../src/lib/recordTime.mjs";

test("Tiada kad kuiz rekaan untuk akaun belum mencuba", () => {
  assert.deepEqual(studentStudyHistory(), []);
  const entries = studentStudyHistory({ sessions: [{ id: 's', topic_name: 'Membilang' }] });
  assert.deepEqual(entries.map(r => [r.title, r.label]), [['Membilang', 'Sesi belajar']]);
  assert.equal(malaysiaRecordDateTime(entries[0].date), undefined);
});

test("Susun misi dan kuiz ikut waktu tamat; paparkan waktu MYT, bukan tempoh rekaan", () => {
  const finishedAt = "2026-12-10T07:46:37.192000";
  const entries = studentStudyHistory({
    completions: [
      { id: 'p', lesson_id: 'l', title: 'Susunan Nombor', completed_at: finishedAt },
      { id: 'replay', lesson_id: 'l', completed_at: "2026-12-10T07:51:00Z" },
    ],
    sessions: [{ id: 's', created_date: "2026-12-10T15:43:00+08:00", duration_minutes: 2 }],
    quizzes: [{ id: 'q', created_date: "2026-12-10T07:40:00Z", completed_at: "2026-12-10T07:52:00Z", score: 0 }],
  });
  assert.deepEqual(entries.map(e => e.label), ["Kuiz · 0%", "Misi selesai", "Sesi belajar · 2 minit"]);
  assert.equal(malaysiaRecordDateTime(entries[1].date), malaysiaRecordDateTime("2026-12-10T15:46:37+08:00"));
  assert.match(malaysiaRecordDateTime(entries[1].date), /3:46.*MYT/);
});
