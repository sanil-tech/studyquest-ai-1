import React from "react";
import { Button } from "@/components/ui/button";
import { Save, CheckCircle, Send, Loader2 } from "lucide-react";

/**
 * AdventurePublishAction Component
 * 
 * Provides action buttons for saving draft, approving, and publishing an AdventurePackage.
 * 
 * @param {Object} props
 * @param {Function} props.onSaveDraft - Save draft handler
 * @param {Function} props.onApprove - Approve handler
 * @param {Function} props.onPublish - Publish handler
 * @param {string} [props.status="draft"] - Status ("draft" | "approved" | "published")
 * @param {boolean} [props.isValid=true] - Whether schema validation passed
 * @param {boolean} [props.loading=false] - Async action loading state
 */
export function AdventurePublishAction({
  onSaveDraft,
  onApprove,
  onPublish,
  status = "draft",
  isValid = true,
  loading = false
}) {
  return (
    <div className="p-4 border border-[#DEE3D8] rounded-2xl bg-white text-[#10261F] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center gap-2 text-xs">
        <span className="font-semibold text-[#586D65]">Status Kembara:</span>
        <span
          className={`font-semibold text-xs ${
            status === "published"
              ? "text-[#133E30]"
              : status === "approved"
              ? "text-[#133E30]"
              : "text-amber-800"
          }`}
        >
          {status === "published" ? "Diterbitkan" : status === "approved" ? "Diluluskan" : "Draf AI"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        {/* Action 1: Save Draft */}
        <Button
          size="sm"
          variant="outline"
          onClick={onSaveDraft}
          disabled={loading}
          className="flex-1 sm:flex-initial gap-1.5 bg-white hover:bg-[#EFF4F0] border-[#DEE3D8] text-[#133E30] rounded-xl font-semibold whitespace-nowrap shrink-0"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-[#586D65]" />}
          Simpan Draf
        </Button>

        {/* Action 2: Approve Adventure */}
        <Button
          size="sm"
          variant="outline"
          onClick={onApprove}
          disabled={loading || !isValid || status === "published"}
          className="flex-1 sm:flex-initial gap-1.5 bg-[#EDF4F0] hover:bg-[#E1ECE6] border-[#D4E2DA] text-[#133E30] rounded-xl font-semibold whitespace-nowrap shrink-0"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
          Luluskan Kembara
        </Button>

        {/* Action 3: Publish Adventure */}
        <Button
          size="sm"
          onClick={onPublish}
          disabled={loading || !isValid}
          className="flex-1 sm:flex-initial gap-1.5 bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-semibold whitespace-nowrap shrink-0"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              Terbitkan Kembara
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

export default AdventurePublishAction;
