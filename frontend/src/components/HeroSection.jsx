import React, { useState } from "react";
import {
  ArrowRight,
  ScanBarcode,
  ShieldAlert,
  TrendingUp,
  Pill,
  ShoppingBag,
  Layers,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const previewModes = {
  all: {
    id: "all",
    label: "All-in-One",
    badge: "RETAIL + PHARMACY",
    headlineAccent: "Retail & Pharmacy",
    summary:
      "Run fast POS billing, barcode scanning, FEFO medicine expiry alerts, and real-time profit tracking from one unified workspace.",
    metrics: [
      {
        label: "Today's Sales",
        value: "$4,850",
        delta: "+15.4%",
        icon: TrendingUp,
        accent: "text-emerald-400",
      },
      {
        label: "Expiry & Stock",
        value: "4 Alerts",
        delta: "FEFO Active",
        icon: ShieldAlert,
        accent: "text-amber-400",
      },
      {
        label: "Bills & Barcode",
        value: "89 Bills",
        delta: "Instant Print",
        icon: ScanBarcode,
        accent: "text-teal-300",
      },
    ],
    highlights: [
      {
        title: "Smart Barcode & FEFO Checkout",
        meta: "Batch #B-204 · Exp in 18d",
        amount: "$124.00",
      },
      {
        title: "Daily Retail + Medicine Profit",
        meta: "After cost, discount & returns",
        amount: "+$1,132.00",
      },
    ],
  },
  pharmacy: {
    id: "pharmacy",
    label: "Pharmacy POS",
    badge: "MEDICINE & FEFO",
    headlineAccent: "Smart Pharmacy",
    summary:
      "Track batch numbers, manufacturing and expiry dates, strip/box/piece units, and auto-prioritize expiring batches before stock goes to waste.",
    metrics: [
      {
        label: "Pharmacy Sales",
        value: "$3,120",
        delta: "+12.8%",
        icon: Pill,
        accent: "text-emerald-400",
      },
      {
        label: "Near Expiry Batches",
        value: "3 Batches",
        delta: "Within 30 Days",
        icon: ShieldAlert,
        accent: "text-rose-400",
      },
      {
        label: "Net Margin",
        value: "$764",
        delta: "24.5% Margin",
        icon: TrendingUp,
        accent: "text-teal-300",
      },
    ],
    highlights: [
      {
        title: "Amoxicillin 500mg (Batch #AM-89)",
        meta: "FEFO Auto-Picked · 14 Strips left",
        amount: "Exp: 19 Jan 2027",
      },
      {
        title: "Omeprazole 20mg Capsule (Batch #OM-12)",
        meta: "Generic: Omeprazole · Box & Strip",
        amount: "In Stock: 420 pcs",
      },
    ],
  },
  retail: {
    id: "retail",
    label: "Retail POS",
    badge: "GROCERY & FASHION",
    headlineAccent: "Fast Retail",
    summary:
      "Speed up checkout counters with instant barcode search, size/color variants, wholesale vs. retail pricing, and customer due tracking.",
    metrics: [
      {
        label: "Counter Sales",
        value: "$1,730",
        delta: "+18.2%",
        icon: ShoppingBag,
        accent: "text-emerald-400",
      },
      {
        label: "Low Stock SKUs",
        value: "2 Items",
        delta: "Reorder Ready",
        icon: Layers,
        accent: "text-amber-400",
      },
      {
        label: "Customer Due",
        value: "$415",
        delta: "6 Accounts",
        icon: ScanBarcode,
        accent: "text-teal-300",
      },
    ],
    highlights: [
      {
        title: "Barcode Scan #8901234567890",
        meta: "Organic Cotton Tee · Size L · Forest Green",
        amount: "$145.00",
      },
      {
        title: "Smart Reorder Suggestion",
        meta: "Premium Pantry Pack · Buy 25 units",
        amount: "Auto Restock",
      },
    ],
  },
};

export default function HeroSection({
  onTryDemo,
  onExploreFeatures,
  storeMode = "all",
  onChangeMode,
  heroImageSrc = "/hero-pos-staff.jpg",
}) {
  const normalizedMode = previewModes[storeMode] ? storeMode : "all";
  const [activeTab, setActiveTab] = useState(normalizedMode);

  const current = previewModes[activeTab] || previewModes.all;

  const handleSelectMode = (modeKey) => {
    setActiveTab(modeKey);
    if (typeof onChangeMode === "function") {
      onChangeMode(modeKey);
    }
  };

  const handleDemoClick = () => {
    if (typeof onTryDemo === "function") {
      onTryDemo(activeTab);
      return;
    }
    const target =
      document.getElementById("pos-counter") ||
      document.getElementById("live-demo");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleExploreClick = () => {
    if (typeof onExploreFeatures === "function") {
      onExploreFeatures();
      return;
    }
    const target = document.getElementById("features");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#071510] via-[#091c15] to-[#050d0a] px-6 py-10 text-slate-100 shadow-2xl sm:px-10 lg:py-14">
      {/* Subtle Dark + Emerald Ambient Glow */}
      <div className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left Column: Value Proposition & CTAs */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/70 px-3.5 py-1.5 text-xs font-medium text-emerald-300 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>SMART BUSINESS MANAGEMENT</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
              {current.badge}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              Run Your Business Smarter with{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200 bg-clip-text text-transparent">
                SmartxPOS Pro
              </span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {current.summary}
            </p>
          </div>

          {/* Key Feature Chips */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              "Fast Barcode Billing",
              "Real-Time Stock & Profit",
              "FEFO Expiry & Batch Alerts",
              "Retail, Pharmacy & All-in-One",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-xl border border-emerald-500/15 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={handleDemoClick}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
            >
              <span>Try Live Demo</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleExploreClick}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/50 px-5 py-3 text-sm font-semibold text-emerald-200 backdrop-blur-md transition hover:border-emerald-400/60 hover:bg-emerald-900/50"
            >
              <span>Explore Features</span>
            </button>
          </div>
        </div>

        {/* Right Column: Retail & Pharmacy Counter Photo + Live KPI & Snapshot */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-emerald-500/25 bg-[#06120e]/90 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
            {/* Window Top Bar & Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/15 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-xs font-semibold tracking-wide text-slate-300">
                  SmartxPOS Pro · {current.headlineAccent}
                </span>
              </div>

              <div className="flex items-center rounded-xl border border-emerald-500/20 bg-slate-950/80 p-1 text-xs">
                {Object.values(previewModes).map((mode) => {
                  const isActive = mode.id === activeTab;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleSelectMode(mode.id)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 font-medium transition ${
                        isActive
                          ? "bg-emerald-500 text-slate-950 shadow-sm"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Retail & Pharmacy Counter Photo with Foreign Staff */}
            <div className="relative mt-4 overflow-hidden rounded-xl border border-emerald-500/20">
              <img
                src={heroImageSrc}
                alt="SmartxPOS Pro Retail and Pharmacy Counter with Staff"
                className="h-48 w-full object-cover sm:h-52"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06120e] via-transparent to-transparent" />
            </div>

            {/* Live KPI Cards */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {current.metrics.map((metric) => {
                const IconComponent = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-emerald-500/15 bg-emerald-950/35 p-3"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{metric.label}</span>
                      <IconComponent className={`h-4 w-4 ${metric.accent}`} />
                    </div>
                    <div className="mt-1.5 text-lg font-bold text-white">
                      {metric.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-emerald-300">
                      {metric.delta}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Queue / Batch / Profit Activity Feed */}
            <div className="mt-3.5 space-y-2">
              {current.highlights.map((row) => (
                <div
                  key={row.title}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-100">
                      {row.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {row.meta}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    {row.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}