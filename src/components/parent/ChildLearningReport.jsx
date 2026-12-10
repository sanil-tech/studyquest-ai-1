import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import DiagnosticReportCard from "@/components/parent/DiagnosticReportCard";
import KSSRMasteryMap from "@/components/student/KSSRMasteryMap";

export default function ChildLearningReport({ childId, childName, autoOpen = false }) {
  const [report, setReport] = useState(null);
  const [status, setStatus] = useState("idle");
  const [expanded, setExpanded] = useState(autoOpen);
  const loadingRef = useRef(false);
  useEffect(() => {
    if (autoOpen) setExpanded(true);
  }, [autoOpen]);
  const loadReport = async () => {
    if (loadingRef.current || status === "ready") return;
    loadingRef.current = true;
    setStatus("pending");
    try {
      const { data } = await base44.functions.invoke("getStudentDashboardPackage", { student_id: childId });
      if (data?.success !== true || data.user?.id !== childId) throw new Error("Report unavailable");
      setReport(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    } finally {
      loadingRef.current = false;
    }
  };
  useEffect(() => {
    if (expanded && status === "idle") void loadReport();
  }, [expanded, status]);
  return (
    <details open={expanded} className="rounded-2xl border border-[#DEE3D8] bg-white p-4 sm:p-6"
      onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary className="min-h-11 cursor-pointer rounded-lg py-2 font-heading text-lg font-bold text-[#10261F]">
        Laporan Pembelajaran Anak
      </summary>
      <div className="space-y-3 pt-2">
        {status === "pending" && <p role="status" className="text-sm">Memuatkan laporan…</p>}
        {status === "error" && <button type="button" onClick={loadReport}
          className="min-h-11 text-sm font-semibold text-[#133E30] underline">Laporan tidak dapat dibuka. Cuba lagi</button>}
        {report && (
          <>
            <DiagnosticReportCard childId={childId} childName={childName} />
            {report.skillProfiles?.length > 0 ? (
              <>
                <p className="text-sm text-[#425850]">Panduan daripada rekod latihan, bukan penetapan Tahap Penguasaan PBD oleh guru.</p>
                <KSSRMasteryMap skillProfiles={report.skillProfiles} summary={report.kssrSummary} />
              </>
            ) : <p className="text-sm text-[#425850]">Belum ada bukti latihan untuk peta kemahiran KSSR.</p>}
          </>
        )}
      </div>
    </details>
  );
}
