import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { IdCard, Copy, RefreshCw, QrCode, Check, Sparkles, KeyRound } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { QRCodeSVG } from "qrcode.react";

export default function StudentIdSection({ user }) {
  const { toast } = useToast();
  const [studentId, setStudentId] = useState(null);
  const [linkCode, setLinkCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id]);

  const loadData = async () => {
    try {
      // Dapatkan atau Jana ID Pelajar
      if (user.student_id) {
        setStudentId(user.student_id);
      } else {
        const result = await base44.functions.invoke('generateStudentId', {});
        setStudentId(result.student_id);
      }

      // Dapatkan Kod Pautan aktif
      const codes = await base44.asServiceRole.entities.ParentLinkCode.filter({
        child_id: user.id,
        is_active: true
      });

      if (codes.length > 0) {
        const now = new Date();
        const expiresAt = new Date(codes[0].expires_at);
        if (now < expiresAt) {
          setLinkCode({
            code: codes[0].code,
            expires_at: codes[0].expires_at
          });
        }
      }
    } catch (err) {
      console.error("Gagal memuatkan ID Pelajar / Kod Pautan:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLinkCode = async () => {
    setGenerating(true);
    try {
      const result = await base44.functions.invoke('generateParentLinkCode', {});
      setLinkCode({
        code: result.code,
        expires_at: result.expires_at
      });
      toast({
        title: "Kod Rahsia Dijana! ✨",
        description: "Berikan kod ini kepada ibu bapa anda. Ia sah selama 24 jam.",
      });
    } catch (err) {
      toast({
        title: "Gagal Menjana Kod",
        description: err.message || "Sila cuba lagi sebentar lagi.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'id') {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2000);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
      toast({
        title: "Disalin! 📋",
        description: `${type === 'id' ? 'ID Pelajar' : 'Kod Pautan'} berjaya disalin.`,
      });
    } catch (err) {
      toast({
        title: "Gagal Menyalin",
        description: "Sila salin secara manual.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-10 bg-[#F7F8F4] rounded-2xl border border-dashed border-[#DEE3D8]">
        <Sparkles className="w-7 h-7 text-[#133E30] animate-spin mb-3" style={{ animationDuration: '3s' }} />
        <p className="text-sm font-medium text-[#586D65]">Menyediakan Kad Pengenalan...</p>
      </div>
    );
  }

  const isExpired = linkCode && new Date() > new Date(linkCode.expires_at);

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-[#EDF4F0] rounded-xl text-[#133E30]">
            <IdCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-[#10261F]">Maklumat Pengembara</h2>
            <p className="text-xs text-[#586D65]">ID rasmi dan kod rahsia anda di StudyQuest.</p>
          </div>
        </div>

        <div className="space-y-3">
          
          {/* BAHAGIAN 1: ID PELAJAR */}
          <div className="bg-[#F7F8F4] p-3.5 rounded-xl border border-[#DEE3D8] space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#3C544B]">ID Pelajar (Tetap)</label>
              <span className="text-xs font-semibold text-[#133E30]">Kekal</span>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 bg-white rounded-xl px-4 py-2.5 font-mono text-base font-bold text-[#10261F] text-center border border-[#DEE3D8] flex items-center justify-center tabular-metric">
                {studentId || "Belum Dijana"}
              </div>
              {studentId && (
                <Button
                  className={`h-auto w-12 rounded-xl transition-colors ${
                    copiedId 
                      ? "bg-[#133E30] hover:bg-[#1A5240] text-white" 
                      : "bg-[#133E30] hover:bg-[#1A5240] text-white"
                  }`}
                  onClick={() => copyToClipboard(studentId, 'id')}
                >
                  {copiedId ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                </Button>
              )}
            </div>
            <p className="text-xs text-[#586D65] font-medium">
              Kongsi ID ini kepada ibu bapa supaya mereka boleh menghantar permintaan pautan.
            </p>
          </div>

          {/* BAHAGIAN 2: KOD RAHSIA (LINK CODE) */}
          <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Kod Pautan Segera
              </label>
              {linkCode && !isExpired && (
                <span className="text-xs font-semibold text-[#B45309]">Sah 24 Jam</span>
              )}
            </div>
            
            {linkCode && !isExpired ? (
              <div className="flex gap-2">
                <div className="flex-1 bg-white rounded-xl px-4 py-2.5 font-mono text-lg tracking-widest font-bold text-[#B45309] text-center border border-amber-200 flex items-center justify-center tabular-metric">
                  {linkCode.code}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    className={`h-auto w-12 rounded-xl transition-colors ${
                      copiedCode 
                        ? "bg-[#133E30] hover:bg-[#1A5240] text-white" 
                        : "bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F]"
                    }`}
                    onClick={() => copyToClipboard(linkCode.code, 'code')}
                  >
                    {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <Button
                    className="h-auto w-12 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white transition-colors"
                    onClick={() => setShowQR(!showQR)}
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={handleGenerateLinkCode}
                disabled={generating}
                className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Menjana Kod...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Jana Kod Rahsia Baru
                  </>
                )}
              </Button>
            )}

            {linkCode && !isExpired && (
              <p className="text-xs font-medium text-[#92400E]/80">
                Tamat pada: {new Date(linkCode.expires_at).toLocaleString('ms-MY', { 
                  day: 'numeric', 
                  month: 'short', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            )}

            {isExpired && (
              <p className="text-xs font-medium text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                Kod ini telah tamat tempoh. Sila jana kod yang baru.
              </p>
            )}
          </div>

          {/* BAHAGIAN 3: PAPARAN QR CODE */}
          <AnimatePresence>
            {showQR && linkCode && !isExpired && studentId && (
              <motion.div
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                className="overflow-hidden"
              >
                <div className="bg-[#133E30] p-6 rounded-2xl flex flex-col items-center mt-2">
                  <div className="bg-white p-4 rounded-xl">
                    <QRCodeSVG
                      value={JSON.stringify({
                        student_id: studentId,
                        link_code: linkCode.code
                      })}
                      size={180}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                  <p className="text-xs text-[#D6E5DD] mt-4 text-center font-medium max-w-[220px]">
                    Minta ibu bapa imbas kod ini menggunakan peranti mereka.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}