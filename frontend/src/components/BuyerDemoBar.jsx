import React, { useState } from "react";
import { RotateCcw, ShieldCheck, Sparkles, Info } from "lucide-react";

export default function BuyerDemoBar({ onResetDemo }) {
  const [showGuide, setShowGuide] = useState(false);

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all demo products, batches, customers, sales & settings to default?"
    );
    if (!confirmed) return;

    [
      "smartpos_products_v1",
      "smartpos_sales_v1",
      "smartpos_mode_v1",
      "smartpos_batches_v1",
      "smartpos_customers_v1",
      "smartpos_store_settings_v1",
    ].forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore storage errors
      }
    });

    if (typeof onResetDemo === "function") {
      onResetDemo();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-500/20 bg-[#071611]/95 p-4 text-slate-100">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Buyer Sandbox Ready
          </span>
          <span className="inline-flex items-center gap-1 text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            LocalStorage Persistence · FEFO Batches · Due & Loyalty Ledger
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40"
          >
            <Info className="h-3.5 w-3.5 text-emerald-400" />
            <span>{showGuide ? "Hide Buyer Notes" : "Buyer Test Guide"}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3 text-xs text-slate-300 sm:grid-cols-3">
          <div className="rounded-xl bg-white/[0.03] p-3">
            <p className="font-bold text-emerald-300">1. Fast POS Billing</p>
            <p className="mt-1 text-[11px] text-slate-400">
              Click products or scan barcode, apply discount, generate instant
              receipt & auto-deduct stock.
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.03] p-3">
            <p className="font-bold text-emerald-300">2. Due & Loyalty Sync</p>
            <p className="mt-1 text-[11px] text-slate-400">
              Select a customer with Due / Credit to update due balance, tier &
              points across pages.
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.03] p-3">
            <p className="font-bold text-emerald-300">3. FEFO Expiry Control</p>
            <p className="mt-1 text-[11px] text-slate-400">
              Earliest-expiring medicine batches are prioritized automatically
              with 30-day alerts.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}