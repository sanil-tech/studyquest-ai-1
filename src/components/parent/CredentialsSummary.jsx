import React, { useState, useRef } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GraduationCap, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, Copy, Check, Key, Lock, User, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "@/components/ui/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function CredentialsSummary({ open, onOpenChange, credentials, childName }) {
  const [copiedField, setCopiedField] = useState(null);
  const cardRef = useRef(null);

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast({ title: "Copied!", description: `${field} copied to clipboard` });
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      toast({ title: "Failed", description: "Could not copy to clipboard", variant: "destructive" });
    }
  };

  const downloadPDF = async () => {
    try {
      const element = cardRef.current;
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 20, pdfWidth, pdfHeight);
      pdf.save(`${childName || "Child"}-Login-Card.pdf`);
      
      toast({ title: "Downloaded!", description: "Login card saved as PDF" });
    } catch (err) {
      toast({ title: "Failed", description: "Could not generate PDF", variant: "destructive" });
    }
  };

  const printCard = () => {
    const printWindow = window.open("", "_blank");
    const cardContent = cardRef.current.innerHTML;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>${childName || "Child"} - Login Card</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .card { border: 2px solid #133E30; border-radius: 16px; padding: 32px; max-width: 500px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 24px; }
            .title { font-size: 24px; font-weight: bold; color: #133E30; }
            .credential { margin: 16px 0; padding: 12px; background: #F7F8F4; border-radius: 8px; }
            .label { font-size: 12px; color: #586D65; text-transform: uppercase; }
            .value { font-size: 18px; font-weight: bold; font-family: monospace; color: #10261F; }
            .warning { margin-top: 24px; padding: 12px; background: #fef3c7; border-radius: 8px; font-size: 12px; color: #92400e; }
          </style>
        </head>
        <body>
          <div class="card">${cardContent}</div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  };

  if (!credentials) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-white border border-[#DEE3D8] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading flex items-center gap-2 text-[#10261F]">
            <Shield className="w-5 h-5 text-[#133E30]" />
            Login Credentials Created
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Alert className="bg-amber-50 border-amber-200 rounded-xl">
            <AlertCircle className="w-4 h-4 text-amber-700" />
            <AlertDescription className="text-sm text-amber-900">
              <strong>Important:</strong> The password is shown only once. Please save it securely or download the login card.
            </AlertDescription>
          </Alert>

          {/* Login Card Preview */}
          <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#EDF4F0] rounded-2xl border border-[#D4E2DA] p-6"
          >
            <div className="text-center mb-6">
              <div className="flex justify-center mb-3">
                <div className="w-12 h-12 rounded-2xl bg-[#133E30] flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#10261F]">StudyQuest Login Card</h3>
              <p className="text-sm text-[#586D65] mt-1">{childName || "Child"}</p>
            </div>

            <div className="space-y-3">
              {/* Student ID */}
              <div className="bg-white border border-[#DEE3D8] rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-4 h-4 text-[#586D65]" />
                  <span className="text-xs font-medium text-[#586D65]">Student ID</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-[#133E30] font-mono tabular-metric">{credentials.student_id}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(credentials.student_id, "student_id")}
                  >
                    {copiedField === "student_id" ? (
                      <Check className="w-4 h-4 text-[#133E30]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#586D65]" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Username */}
              {credentials.username && (
                <div className="bg-white border border-[#DEE3D8] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-[#586D65]" />
                    <span className="text-xs font-medium text-[#586D65]">Username (Optional)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-[#10261F] font-mono">{credentials.username}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(credentials.username, "username")}
                    >
                      {copiedField === "username" ? (
                        <Check className="w-4 h-4 text-[#133E30]" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#586D65]" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* Password */}
              <div className="bg-white rounded-xl p-4 border border-amber-200">
                <div className="flex items-center gap-2 mb-1">
                  <Key className="w-4 h-4 text-amber-700" />
                  <span className="text-xs font-semibold text-amber-800">Password (Save This)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-amber-900 font-mono">{credentials.password}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(credentials.password, "password")}
                  >
                    {copiedField === "password" ? (
                      <Check className="w-4 h-4 text-[#133E30]" />
                    ) : (
                      <Copy className="w-4 h-4 text-amber-700" />
                    )}
                  </Button>
                </div>
              </div>

              {/* PIN (if enabled) */}
              {credentials.pin_enabled && credentials.pin && (
                <div className="bg-white border border-[#DEE3D8] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Lock className="w-4 h-4 text-[#586D65]" />
                    <span className="text-xs font-medium text-[#586D65]">PIN Code</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-[#10261F] font-mono tracking-widest tabular-metric">{credentials.pin}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(credentials.pin, "pin")}
                    >
                      {copiedField === "pin" ? (
                        <Check className="w-4 h-4 text-[#133E30]" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#586D65]" />
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Warning */}
            <div className="mt-5 p-3 bg-amber-50 rounded-xl border border-amber-200">
              <p className="text-xs text-amber-900 text-center font-medium">
                Keep this card safe. Password cannot be viewed again after closing this screen.
              </p>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={downloadPDF} className="h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold whitespace-nowrap">
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button onClick={printCard} variant="outline" className="h-11 rounded-xl border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] font-semibold whitespace-nowrap">
              <Printer className="w-4 h-4 mr-2" />
              Print Card
            </Button>
          </div>

          <Button
            onClick={() => onOpenChange(false)}
            className="w-full h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold whitespace-nowrap"
          >
            I've Saved the Credentials - Continue
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}