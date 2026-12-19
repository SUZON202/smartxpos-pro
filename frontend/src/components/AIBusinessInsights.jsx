import React, { useMemo, useState } from "react";
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

const formatUSD = (val) => {
  const num = Number.isFinite(val) ? val : 0;
  return `$${num.toFixed(2)}`;
};

export default function AIBusinessInsights({
  products = [],
  sales = [],
  storeMode = "all",
  onNavigate,
}) {
  const [appliedNote, setAppliedNote] = useState("");

  const insights = useMemo(() => {
    const scopedProducts = products.filter((p) => {
      if (storeMode === "all") return true;
      return (p.category || "").toLowerCase() === storeMode.toLowerCase();
    });

    const totalRevenue = sales.reduce(
      (sum, s) => sum + (Number(s.grandTotal ?? s.total) || 0),
      0
    );
    const totalProfit = sales.reduce((sum, s) => {
      if (typeof s.netProfit === "number") return sum + s.netProfit;
      const rev = Number(s.grandTotal ?? s.total) || 0;
      const cost = Number(s.totalCost) || rev * 0.55;
      return sum + (rev - cost);
    }, 0);

    const lowStockItems = scopedProducts.filter(
      (p) => (p.stock ?? 0) <= (p.reorderLevel ?? 10)
    );
    const reorderBudget = lowStockItems.reduce((sum, p) => {
      const target = p.targetStock || (p.reorderLevel || 10) * 2;
      const need = Math.max(1, target - (p.stock ?? 0));
      return sum + need * (Number(p.costPrice) || 0);
    }, 0);

    const now = new Date();
    const nearExpiryItems = scopedProducts.filter((p) => {
      if (!p.expiry && !p.expiryDate) return false;
      const expDate = new Date(p.expiry || p.expiryDate);
      if (Number.isNaN(expDate.getTime())) return false;
      const diffDays = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));
      return diffDays <= 30;
    });

    const profitMarginPct =
      totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : "38.5";

    const cards = [
      {
        id: "profit-pulse",
        badge: "PROFITABILITY",
        title: "Net Margin & Revenue Pulse",
        metric: `${profitMarginPct}% Margin · ${formatUSD(totalProfit)} Profit`,
        summary: `Tracked sales revenue stands at ${formatUSD(
          totalRevenue
        )}. Prioritizing high-margin SKUs and reducing ad-hoc discounts can lift net profit further.`,
        ctaLabel: "Open POS Counter",
        targetTab: "pos",
        tone: "emerald",
        icon: TrendingUp,
      },
      {
        id: "reorder-ai",
        badge: "REORDER FORECAST",
        title: `${lowStockItems.length} Low-Stock Items Need Restock`,
        metric: `Est. Restock: ${formatUSD(reorderBudget)}`,
        summary:
          lowStockItems.length > 0
            ? `${lowStockItems[0].name} and ${Math.max(
                0,
                lowStockItems.length - 1
              )} other item(s) are at or below reorder threshold.`
            : "All monitored products currently sit above their reorder threshold.",
        ctaLabel: "View Reorder List",
        targetTab: "products",
        tone: "amber",
        icon: AlertTriangle,
      },
      {
        id: "fefo-ai",
        badge: "FEFO EXPIRY GUARD",
        title: `${nearExpiryItems.length} Batch/Expiry Alert(s)`,
        metric: "FEFO Priority Recommended",
        summary:
          nearExpiryItems.length > 0
            ? `Dispense earliest-expiring batches first to avoid write-offs on near-expiry stock.`
            : "No medicines are within the 30-day critical expiry window.",
        ctaLabel: "Check Batches & Expiry",
        targetTab: "batches",
        tone: "teal",
        icon: ShieldAlert,
      },
    ];

    return {
      cards,
      totalRevenue,
      totalProfit,
      lowStockCount: lowStockItems.length,
      nearExpiryCount: nearExpiryItems.length,
    };
  }, [products, sales, storeMode]);

  const handleRunSmartScan = () => {
    setAppliedNote(
      `AI Scan complete (${storeMode.toUpperCase()} mode): ${
        insights.lowStockCount
      } reorder alert(s), ${
        insights.nearExpiryCount
      } expiry watch item(s), net profit ${formatUSD(insights.totalProfit)}.`
    );
  };

  return (
    <section
      id="ai-business-insights"
      className="space-y-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#071913] via-[#081c15] to-[#05100c] p-5 text-slate-100 shadow-xl"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-emerald-500/15 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>AI BUSINESS INSIGHTS</span>
          </div>
          <h2 className="mt-2 text-xl font-extrabold text-white">
            Smart Profit, Reorder & Expiry Copilot
          </h2>
          <p className="text-xs text-slate-300">
            Automated operational signals across Retail & Pharmacy in USD ($).
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunSmartScan}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Run AI Scan</span>
        </button>
      </div>

      {appliedNote && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-3.5 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{appliedNote}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {insights.cards.map((card) => {
          const IconComponent = card.icon;
          const badgeTone =
            card.tone === "amber"
              ? "border-amber-400/35 bg-amber-500/15 text-amber-300"
              : card.tone === "teal"
              ? "border-teal-300/35 bg-teal-500/15 text-teal-200"
              : "border-emerald-400/35 bg-emerald-500/15 text-emerald-300";

          return (
            <div
              key={card.id}
              className="flex flex-col justify-between rounded-xl border border-emerald-500/20 bg-[#06130f]/90 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeTone}`}
                  >
                    {card.badge}
                  </span>
                  <IconComponent className="h-4 w-4 text-emerald-400" />
                </div>

                <h3 className="mt-3 text-sm font-bold text-white">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs font-extrabold text-emerald-300">
                  {card.metric}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {card.summary}
                </p>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(card.targetTab)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-emerald-300 transition hover:text-emerald-200"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}