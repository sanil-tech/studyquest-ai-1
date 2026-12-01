import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Activity, Search, CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function ChildLoginHealthCheck({ open, onOpenChange }) {
  const [query, setQuery] = useState("corry_1204");
  const [testPin, setTestPin] = useState("1234");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const handleRunDiagnostic = async (e) => {
    e.preventDefault();
    setLoading(true);
    setReport(null);

    try {
      const res = await base44.functions.invoke("debugChildAuth", {
        query: query.trim(),
        test_pin: testPin.trim()
      });

      setReport(res.data);
    } catch (err) {
      setReport({ success: false, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl bg-white border border-[#DEE3D8] p-6 shadow-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold text-[#10261F] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#133E30]" /> Diagnostik Log Masuk Murid
          </DialogTitle>
          <DialogDescription className="text-xs text-[#586D65]">
            Uji status pangkalan data dan pengesahan PIN untuk mana-mana akaun murid secara nyata.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleRunDiagnostic} className="space-y-3 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#3C544B] mb-1">Username / ID</label>
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="corry_1204"
                className="h-10 text-xs font-semibold rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] focus:border-[#133E30]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3C544B] mb-1">PIN Ujian</label>
              <Input
                type="password"
                maxLength={4}
                value={testPin}
                onChange={(e) => setTestPin(e.target.value)}
                placeholder="1234"
                className="h-10 text-xs font-semibold rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] text-center tracking-widest focus:border-[#133E30]"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-semibold text-xs h-10 whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Search className="w-4 h-4 mr-1.5" />}
            Jalankan Ujian Diagnostik
          </Button>
        </form>

        {report && (
          <div className="mt-4 space-y-3 pt-3 border-t border-[#DEE3D8]">
            {report.found ? (
              <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-3.5 rounded-2xl space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#133E30] font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#133E30]" /> Akaun Ditemui
                </div>
                <div className="grid grid-cols-2 gap-1 text-xs text-[#10261F] font-medium pt-1">
                  <span>Nama: <strong>{report.user.nickname}</strong></span>
                  <span>Username: <strong>{report.user.username}</strong></span>
                  <span>ID Murid: <strong className="font-mono">{report.user.student_id}</strong></span>
                  <span>Peranan: <strong>{report.user.app_role}</strong></span>
                </div>
              </div>
            ) : (
              <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl flex items-center gap-2 text-rose-800 font-semibold text-xs">
                <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                {report.error || "Akaun tidak ditemui di dalam pangkalan data."}
              </div>
            )}

            {report.pin_verification && (
              <div className={`p-3 rounded-2xl border text-xs font-semibold flex items-center justify-between ${
                report.pin_verification.is_valid ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#10261F]" : "bg-amber-50 border-amber-200 text-amber-900"
              }`}>
                <span>Padanan PIN ({report.pin_verification.test_pin}):</span>
                <span className="font-mono font-bold">
                  {report.pin_verification.is_valid ? "SAH" : "SALAH"}
                </span>
              </div>
            )}

            {/* Diagnostic Log Output */}
            {report.logs && (
              <div className="bg-[#10261F] text-[#D6E5DD] border border-[#1E5845] p-3 rounded-2xl font-mono text-xs space-y-1 max-h-40 overflow-y-auto">
                <p className="text-[#8BB5A2] font-semibold border-b border-[#1E5845] pb-1">Log Diagnostik Pelayan</p>
                {report.logs.map((log, idx) => (
                  <p key={idx}>{log}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
