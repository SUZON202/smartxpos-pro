import React, { useState } from "react";
import {
  X,
  PlayCircle,
  CheckCircle2,
  ArrowRight,
  ScanBarcode,
  Pill,
  Package,
  BarChart3,
  Building2,
} from "lucide-react";

const walkthroughSteps = [
  {
    id: "step-1",
    icon: ScanBarcode,
    title: "1. Fast Barcode & Counter Billing",
    duration: "01:15",
    summary:
      "Search or scan barcodes, apply discounts, choose Cash/Card/Due payment, and print instant receipts.",
    targetTab: "pos",
  },
  {
    id: "step-2",
    icon: Pill,
    title: "2. Pharmacy FEFO & Expiry Alerts",
    duration: "01:30",
    summary:
      "Track medicine batches, expiry dates, suppliers, and Generic vs. Brand items with automatic FEFO sorting.",
    targetTab: "batches",
  },
  {
    id: "step-3",
    icon: Package,
    title: "3. Low Stock, Barcode Labels & Transfer",
    duration: "01:45",
    summary:
      "Spot low-stock SKUs, preview & print barcode sticker labels, and transfer stock across branches.",
    targetTab: "products",
  },
  {
    id: "step-4",
    icon: BarChart3,
    title: "4. Expenses, Net P&L & Best Sellers",
    duration: "01:20",
    summary:
      "Log daily expenses, view true Net Profit & Loss after costs, and check top-selling products.",
    targetTab: "reports",
  },
  {
    id: "step-5",
    icon: Building2,
    title: "5. Multi-Branch, Staff Roles & JSON Backup",
    duration: "01:10",
    summary:
      "Switch branches & staff roles (Admin, Pharmacist, Cashier) and export/restore JSON backups anytime.",
    targetTab: "settings",
  },
];

export default function ProductWalkthroughModal({
  isOpen = false,
  onClose,
  onSelectTab,
  videoEmbedUrl = "",
}) {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  if (!isOpen) return null;

  const currentStep = walkthroughSteps[activeStepIndex] || walkthroughSteps[0];
  const ActiveIcon = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#071510] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-500/15 bg-[#05100c] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <PlayCircle className="h-5 w-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-extrabold text-white sm:text-base">
                Quick Product Walkthrough & Tutorial
              </h3>
              <p className="text-[11px] text-slate-400">
                Interactive guide for buyers & store operators
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Walkthrough Modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {videoEmbedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-emerald-500/20 bg-black">
              <iframe
                src={videoEmbedUrl}
                title="SmartxPOS Pro Video Tutorial"
                className="h-full w-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/60 to-slate-950 p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                  <ActiveIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span>
                    STEP {activeStepIndex + 1} OF {walkthroughSteps.length}
                  </span>
                </span>
                <span className="font-mono text-xs text-slate-400">
                  ~{currentStep.duration}
                </span>
              </div>

              <h4 className="mt-3 text-lg font-extrabold text-white">
                {currentStep.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {currentStep.summary}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Ready to test live in workspace</span>
                </div>

                {typeof onSelectTab === "function" && currentStep.targetTab && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(currentStep.targetTab);
                      if (typeof onClose === "function") onClose();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
                  >
                    <span>Jump to Module</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step Selector Pills */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {walkthroughSteps.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStepIndex(idx)}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  idx === activeStepIndex
                    ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                    : "border-white/10 bg-slate-950/60 text-slate-300 hover:border-emerald-500/30"
                }`}
              >
                <span className="truncate">{st.title}</span>
                <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-400">
                  {st.duration}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}