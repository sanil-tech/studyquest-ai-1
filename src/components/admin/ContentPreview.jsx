import React from "react";
import ReactMarkdown from "react-markdown";
import {
  BookOpen, Layers, HelpCircle, Gamepad2, GraduationCap,
  Network, Video, Lightbulb, AlertTriangle, FileText, CheckCircle2,
  Target, KeyRound, Image as ImageIcon,
} from "lucide-react";

const Section = ({ icon: Icon, title, children }) => (
  <div className="mb-4 last:mb-0">
    <div className="flex items-center gap-1.5 mb-2 text-[#133E30]">
      {Icon && <Icon className="w-3.5 h-3.5" />}
      <h5 className="text-xs font-heading font-bold">{title}</h5>
    </div>
    {children}
  </div>
);

const Badge = ({ children, color = "slate" }) => {
  const colors = {
    slate: "text-[#586D65]",
    emerald: "text-[#133E30]",
    amber: "text-amber-800",
    blue: "text-[#133E30]",
    purple: "text-[#3C544B]",
    rose: "text-rose-700",
  };
  return <span className={`text-xs font-semibold ${colors[color] || colors.slate}`}>{children}</span>;
};

const MarkdownBody = ({ content }) => (
  <div className="prose prose-sm max-w-none lesson-content text-sm leading-relaxed text-[#10261F]">
    <ReactMarkdown>{content || ""}</ReactMarkdown>
  </div>
);

const Card = ({ children, className = "" }) => (
  <div className={`p-3.5 rounded-xl border border-[#DEE3D8] bg-white shadow-[0_1px_2px_rgba(16,38,31,0.03)] ${className}`}>{children}</div>
);

export default function ContentPreview({ contentType, content }) {
  if (!content) return null;
  const c = typeof content === "string" ? (() => { try { return JSON.parse(content); } catch { return null; } })() : content;
  if (!c) return <p className="text-xs text-[#586D65]">Kandungan tidak sah.</p>;

  switch (contentType) {
    case "lesson_notes":
      return (
        <>
          {c.title && <h3 className="text-lg font-heading font-bold text-[#10261F] mb-3">{c.title}</h3>}
          {c.learning_goal && (
            <Section icon={Target} title="Matlamat Pembelajaran">
              <p className="text-sm bg-[#EDF4F0] text-[#10261F] p-3 rounded-xl border border-[#D4E2DA]">{c.learning_goal}</p>
            </Section>
          )}
          {Array.isArray(c.key_points) && c.key_points.length > 0 && (
            <Section icon={KeyRound} title="Fakta Utama">
              <ul className="list-disc list-inside text-sm space-y-1 ml-1 text-[#3C544B]">
                {c.key_points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </Section>
          )}
          {c.concept_explanation && (
            <Section icon={BookOpen} title="Penjelasan Konsep">
              <Card><MarkdownBody content={c.concept_explanation} /></Card>
            </Section>
          )}
          {Array.isArray(c.examples) && c.examples.length > 0 && (
            <Section icon={CheckCircle2} title={`Contoh (${c.examples.length})`}>
              <div className="space-y-2">
                {c.examples.map((ex, i) => (
                  <Card key={i}>
                    <p className="text-sm font-semibold text-[#10261F] mb-1 tabular-metric">{i + 1}. {ex.problem}</p>
                    <p className="text-sm text-[#133E30]"><span className="font-semibold">Jawapan:</span> {ex.solution}</p>
                  </Card>
                ))}
              </div>
            </Section>
          )}
          {Array.isArray(c.visual_suggestions) && c.visual_suggestions.length > 0 && (
            <Section icon={ImageIcon} title="Cadangan Visual">
              <ul className="list-disc list-inside text-sm space-y-1 ml-1 text-[#586D65]">
                {c.visual_suggestions.map((v, i) => <li key={i}>{v}</li>)}
              </ul>
            </Section>
          )}
          {c.memory_tips && (
            <Section icon={Lightbulb} title="Tip Ingatan">
              <p className="text-sm bg-amber-50 text-amber-950 p-3 rounded-xl border border-amber-200 italic">{c.memory_tips}</p>
            </Section>
          )}
          {c.mini_activity && (
            <Section icon={Gamepad2} title="Aktiviti Mini">
              <p className="text-sm bg-[#EDF4F0] text-[#10261F] p-3 rounded-xl border border-[#D4E2DA]">{c.mini_activity}</p>
            </Section>
          )}
          {Array.isArray(c.quick_check) && c.quick_check.length > 0 && (
            <Section icon={HelpCircle} title={`Semakan Pantas (${c.quick_check.length})`}>
              <div className="space-y-2">
                {c.quick_check.map((q, i) => (
                  <Card key={i}>
                    <p className="text-sm font-semibold text-[#10261F] mb-1 tabular-metric">{i + 1}. {q.question}</p>
                    {q.answer && <p className="text-xs text-[#133E30]"><span className="font-semibold">Jawapan:</span> {q.answer}</p>}
                  </Card>
                ))}
              </div>
            </Section>
          )}
        </>
      );

    case "video_script":
      return (
        <Section icon={Video} title="Skrip Video">
          <Card>
            <p className="text-sm text-[#10261F] whitespace-pre-wrap mb-3">{c.video_script}</p>
            {c.video_url && <p className="text-xs text-[#586D65]">Cadangan carian: <em>{c.video_url}</em></p>}
          </Card>
        </Section>
      );

    case "flashcards":
      return (
        <Section icon={Layers} title={`Flashcards (${c.flashcards?.length || 0})`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(c.flashcards || []).map((f, i) => (
              <Card key={i}>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-[#133E30] tabular-metric">#{i + 1}</span>
                </div>
                <p className="text-sm font-semibold text-[#10261F] mb-1">{f.front}</p>
                <div className="border-t border-dashed border-[#DEE3D8] my-2" />
                <p className="text-sm text-[#133E30] font-medium">{f.back}</p>
                {f.explanation && <p className="text-xs text-[#586D65] mt-1.5 italic">{f.explanation}</p>}
              </Card>
            ))}
          </div>
        </Section>
      );

    case "questions":
      return (
        <Section icon={HelpCircle} title={`Soalan Kuiz (${c.questions?.length || 0})`}>
          <div className="space-y-2.5">
            {(c.questions || []).map((q, i) => (
              <Card key={i}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="text-sm font-semibold text-[#10261F] flex-1 tabular-metric">{i + 1}. {q.question}</p>
                  <div className="flex items-center gap-1.5 flex-shrink-0 text-xs">
                    <Badge color={q.difficulty === "easy" ? "emerald" : q.difficulty === "hard" ? "rose" : "amber"}>{q.difficulty}</Badge>
                    {q.cognitive_level && (
                      <>
                        <span className="text-[#637870]" aria-hidden="true">·</span>
                        <Badge color="slate">{q.cognitive_level}</Badge>
                      </>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-2">
                  {(q.options || []).map((opt, j) => {
                    const isCorrect = String(opt).startsWith(String(q.correct_answer)) || opt === q.correct_answer ||
                      String.fromCharCode(65 + j) === String(q.correct_answer).charAt(0);
                    return (
                      <div key={j} className={`text-xs px-2.5 py-1.5 rounded-lg border ${isCorrect ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30] font-semibold" : "bg-[#F7F8F4] border-[#DEE3D8] text-[#3C544B]"}`}>
                        <span className="font-bold mr-1">{String.fromCharCode(65 + j)}.</span>{opt}
                        {isCorrect && <CheckCircle2 className="w-3 h-3 inline ml-1 text-[#133E30]" />}
                      </div>
                    );
                  })}
                </div>
                {q.explanation && <p className="text-xs text-[#586D65] mb-1">{q.explanation}</p>}
                {q.hint && <p className="text-xs text-amber-800">Petunjuk: {q.hint}</p>}
              </Card>
            ))}
          </div>
        </Section>
      );

    case "activity":
      return (
        <Section icon={Gamepad2} title="Aktiviti Pembelajaran">
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Badge color="emerald">{c.activity_type}</Badge>
              <span className="text-[#637870]" aria-hidden="true">·</span>
              <h5 className="text-sm font-bold text-[#10261F]">{c.title}</h5>
            </div>
            <p className="text-sm text-[#3C544B] mb-2 whitespace-pre-wrap">{c.instructions}</p>
            {c.activity_data && (
              <pre className="text-xs bg-[#F7F8F4] text-[#10261F] p-2.5 rounded-lg border border-[#DEE3D8] mt-2 overflow-x-auto">{c.activity_data}</pre>
            )}
          </Card>
        </Section>
      );

    case "teacher_guide":
      return (
        <Section icon={GraduationCap} title="Panduan Guru">
          <Card className="space-y-2.5">
            {c.learning_objective && <div><p className="text-xs font-semibold text-[#133E30] mb-0.5">Objektif</p><p className="text-sm text-[#10261F]">{c.learning_objective}</p></div>}
            {c.success_criteria && <div><p className="text-xs font-semibold text-[#133E30] mb-0.5">Kriteria Kejayaan</p><p className="text-sm text-[#10261F]">{c.success_criteria}</p></div>}
            {c.teaching_strategy && <div><p className="text-xs font-semibold text-[#133E30] mb-0.5">Strategi</p><p className="text-sm text-[#10261F]">{c.teaching_strategy}</p></div>}
            {c.suggested_activity && <div><p className="text-xs font-semibold text-[#133E30] mb-0.5">Aktiviti Cadangan</p><p className="text-sm text-[#10261F]">{c.suggested_activity}</p></div>}
            {c.assessment_notes && <div><p className="text-xs font-semibold text-[#133E30] mb-0.5">Penilaian</p><p className="text-sm text-[#10261F]">{c.assessment_notes}</p></div>}
          </Card>
        </Section>
      );

    case "mindmap":
      return (
        <Section icon={Network} title="Peta Minda">
          <Card>
            <div className="space-y-2.5">
              {(c.branches || []).map((b, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8]">
                  <p className="text-sm font-bold text-[#133E30]">{b.label}</p>
                  {(b.children || []).length > 0 && (
                    <ul className="text-xs ml-4 mt-1 space-y-0.5">
                      {b.children.map((ch, j) => <li key={j} className="list-disc text-[#586D65]">{ch}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </Section>
      );

    case "infographic": {
      const imgUrl = c.image_url || c.media_url;
      const descText = c.short_description || c.summary;
      const pointsList = (Array.isArray(c.key_points) && c.key_points.length > 0) ? c.key_points : c.key_takeaways;
      const labelsList = (Array.isArray(c.visual_labels) && c.visual_labels.length > 0) ? c.visual_labels : c.sections;

      return (
        <Section icon={ImageIcon} title="Infografik (Kad Visual)">
          <Card className="space-y-3">
            {c.title && <h5 className="text-sm font-bold text-[#133E30]">{c.title}</h5>}
            {imgUrl && (
              <div className="rounded-xl overflow-hidden border border-[#DEE3D8] bg-[#10261F]">
                <img src={imgUrl} alt={c.title || "Infografik"} referrerPolicy="no-referrer" className="max-h-56 mx-auto object-contain" />
              </div>
            )}
            {descText && <p className="text-xs bg-[#EDF4F0] text-[#10261F] p-2.5 rounded-lg border border-[#D4E2DA] font-medium">{descText}</p>}
            {Array.isArray(pointsList) && pointsList.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#586D65] mb-1">Poin Utama:</p>
                <ul className="list-disc list-inside text-xs space-y-1">
                  {pointsList.map((pt, i) => <li key={i} className="text-[#3C544B]">{pt}</li>)}
                </ul>
              </div>
            )}
            {Array.isArray(labelsList) && labelsList.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#586D65] mb-1">Fokus Visual:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {labelsList.map((lbl, i) => (
                    <div key={i} className="p-2.5 bg-[#F7F8F4] border border-[#DEE3D8] rounded-lg text-xs space-y-0.5">
                      <p className="font-semibold text-[#133E30] flex items-center gap-1">
                        <span>{lbl.icon || "📌"}</span>
                        <span>{lbl.label || lbl.heading}</span>
                      </p>
                      {(lbl.detail || lbl.content) && <p className="text-[#586D65] text-xs">{lbl.detail || lbl.content}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {c.visual_layout && <p className="text-xs text-[#586D65] italic">Susun atur: {c.visual_layout}</p>}
          </Card>
        </Section>
      );
    }

    case "explanation":
      return (
        <Section icon={Lightbulb} title={`Penjelasan AI (${c.explanations?.length || 0})`}>
          <div className="space-y-2">
            {(c.explanations || []).map((e, i) => (
              <Card key={i}>
                <p className="text-sm font-bold text-[#133E30] mb-1">{e.concept}</p>
                <p className="text-sm text-[#10261F] mb-1.5">{e.explanation}</p>
                {e.example && <p className="text-xs text-[#586D65] mb-1">Contoh: {e.example}</p>}
                {e.analogy && <p className="text-xs text-[#133E30]">Analogi: {e.analogy}</p>}
              </Card>
            ))}
          </div>
        </Section>
      );

    case "common_mistakes":
      return (
        <Section icon={AlertTriangle} title={`Kesilapan Biasa (${c.mistakes?.length || 0})`}>
          <div className="space-y-2">
            {(c.mistakes || []).map((m, i) => (
              <Card key={i}>
                <div className="flex items-start gap-2 mb-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-rose-800">{m.mistake}</p>
                </div>
                <div className="ml-6 space-y-1">
                  <p className="text-sm text-[#133E30]"><span className="font-bold">Betul:</span> {m.correction}</p>
                  {m.explanation && <p className="text-xs text-[#586D65]">{m.explanation}</p>}
                  {m.recommended_activity && <p className="text-xs text-[#133E30]">Cadangan aktiviti: {m.recommended_activity}</p>}
                </div>
              </Card>
            ))}
          </div>
        </Section>
      );

    case "worksheet":
      return (
        <Section icon={FileText} title="Lembaran Kerja">
          <Card><MarkdownBody content={c.content_markdown} /></Card>
        </Section>
      );

    default:
      return (
        <pre className="text-xs bg-[#F7F8F4] text-[#10261F] p-3 rounded-xl border border-[#DEE3D8] overflow-x-auto whitespace-pre-wrap">
          {JSON.stringify(c, null, 2)}
        </pre>
      );
  }
}