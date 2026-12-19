import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Users,
  Wifi,
  WifiOff,
  RefreshCw,
  Download,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

const initialBranches = [
  {
    id: "br-downtown",
    name: "Downtown Flagship",
    type: "Retail & Pharmacy",
    manager: "Hannah Brooks",
    todaySales: 685.0,
    pendingDue: 145.0,
    lowStockCount: 2,
    terminalStatus: "Online",
  },
  {
    id: "br-medcare",
    name: "MedCare Pharmacy Hub",
    type: "Pharmacy",
    manager: "Dr. Lucas Bennett",
    todaySales: 390.5,
    pendingDue: 65.0,
    lowStockCount: 1,
    terminalStatus: "Online",
  },
  {
    id: "br-eastside",
    name: "Eastside Express",
    type: "Retail",
    manager: "Chloe Hayes",
    todaySales: 154.5,
    pendingDue: 50.0,
    lowStockCount: 1,
    terminalStatus: "Online",
  },
];

const initialActivities = [
  {
    id: "act-1",
    staff: "Hannah Brooks",
    role: "Store Manager",
    branch: "Downtown Flagship",
    action: "Completed POS invoice INV-2026-0041 & shared via WhatsApp",
    amount: 230.0,
    time: "8 mins ago",
    synced: true,
  },
  {
    id: "act-2",
    staff: "Dr. Lucas Bennett",
    role: "Lead Pharmacist",
    branch: "MedCare Pharmacy Hub",
    action: "Sorted FEFO batches & flagged near-expiry stock",
    amount: null,
    time: "24 mins ago",
    synced: true,
  },
  {
    id: "act-3",
    staff: "Chloe Hayes",
    role: "Cashier",
    branch: "Eastside Express",
    action: "Collected customer due payment & awarded loyalty points",
    amount: 42.5,
    time: "41 mins ago",
    synced: true,
  },
  {
    id: "act-4",
    staff: "Hannah Brooks",
    role: "Store Manager",
    branch: "Downtown Flagship",
    action: "Restocked low-stock items using Smart Reorder suggestion",
    amount: 169.0,
    time: "1 hr ago",
    synced: true,
  },
];

const formatUSD = (val) => {
  const num = Number(val);
  return `$${(Number.isFinite(num) ? num : 0).toFixed(2)}`;
};

export default function MultiBranchSync({ products = [], sales = [] }) {
  const { activeBranch, setActiveBranch, activeRole, rolePermissions } =
    useStore();

  const [branches] = useState(initialBranches);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [activities, setActivities] = useState(initialActivities);
  const [isOfflineSim, setIsOfflineSim] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState("Just now");
  const [syncBanner, setSyncBanner] = useState("");
  const [newActivityNote, setNewActivityNote] = useState("");

  useEffect(() => {
    try {
      const snapshot = {
        savedAt: new Date().toISOString(),
        selectedBranch,
        activeBranch,
        activeRole,
        productsCount: products.length,
        salesCount: sales.length,
      };
      localStorage.setItem(
        "smartpos_branch_sync_v1",
        JSON.stringify(snapshot)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [selectedBranch, activeBranch, activeRole, products.length, sales.length]);

  const visibleBranches = useMemo(() => {
    if (selectedBranch === "all") return branches;
    return branches.filter((b) => b.id === selectedBranch);
  }, [branches, selectedBranch]);

  const visibleActivities = useMemo(() => {
    if (selectedBranch === "all") return activities;
    const branchObj = branches.find((b) => b.id === selectedBranch);
    if (!branchObj) return activities;
    return activities.filter((a) => a.branch === branchObj.name);
  }, [activities, branches, selectedBranch]);

  const totals = useMemo(() => {
    const branchSales = visibleBranches.reduce(
      (sum, b) => sum + b.todaySales,
      0
    );
    const branchDue = visibleBranches.reduce((sum, b) => sum + b.pendingDue, 0);
    const unsyncedCount = activities.filter((a) => !a.synced).length;
    return { branchSales, branchDue, unsyncedCount };
  }, [visibleBranches, activities]);

  const handleLogActivity = (e) => {
    e.preventDefault();
    const text = newActivityNote.trim();
    if (!text) return;

    const targetBranchName =
      selectedBranch === "all"
        ? activeBranch || "Downtown Flagship"
        : branches.find((b) => b.id === selectedBranch)?.name ||
          activeBranch ||
          "Downtown Flagship";

    const entry = {
      id: `act-${Date.now()}`,
      staff: "Shafiq Suzon",
      role: activeRole || "Admin",
      branch: targetBranchName,
      action: text,
      amount: null,
      time: "Just now",
      synced: !isOfflineSim,
    };

    setActivities((prev) => [entry, ...prev]);
    setNewActivityNote("");
    setSyncBanner(
      isOfflineSim
        ? `Saved "${text}" to offline queue (${targetBranchName}).`
        : `Logged & synced "${text}" for ${targetBranchName}.`
    );
  };

  const handleSyncNow = () => {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    setActivities((prev) => prev.map((a) => ({ ...a, synced: true })));
    setLastSyncedAt(nowLabel);

    try {
      localStorage.setItem(
        "smartpos_offline_backup_v1",
        JSON.stringify({
          syncedAt: new Date().toISOString(),
          activeBranch,
          activeRole,
          products,
          sales,
          activities,
        })
      );
    } catch {
      // ignore storage errors
    }

    setSyncBanner(
      `All branch logs, ${products.length} products, and ${sales.length} sales synced at ${nowLabel}.`
    );
  };

  const handleExportBackup = () => {
    const payload = {
      app: "SmartxPOS Pro",
      currency: "USD",
      exportedAt: new Date().toISOString(),
      selectedBranch,
      activeBranch,
      activeRole,
      products,
      sales,
      activities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smartxpos-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setSyncBanner("Exported JSON snapshot backup for SmartxPOS Pro.");
  };

  return (
    <section
      id="multi-branch-sync"
      className="space-y-6 rounded-2xl border border-emerald-500/25 bg-[#071712]/95 p-5 text-slate-100 shadow-xl"
    >
      {/* Header & Sync Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/80 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>MULTI-BRANCH, STAFF AUDIT & OFFLINE SYNC</span>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-white">
              Active: {activeBranch} · {activeRole}
            </span>
          </div>
          <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
            Branch Operations, Staff Activity & Local Sync
          </h2>
          <p className="text-xs text-slate-300">
            Monitor branch performance in USD ($), audit staff actions, and
            keep local browser storage synced.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOfflineSim((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              isOfflineSim
                ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
                : "border-emerald-500/30 bg-emerald-950/60 text-emerald-300"
            }`}
          >
            {isOfflineSim ? (
              <>
                <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                <span>Offline Queue Mode</span>
              </>
            ) : (
              <>
                <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                <span>Online · Synced ({lastSyncedAt})</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSyncNow}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              Sync Now
              {totals.unsyncedCount > 0 ? ` (${totals.unsyncedCount})` : ""}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-400"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Backup JSON</span>
          </button>
        </div>
      </div>

      {syncBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-xs font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{syncBanner}</span>
        </div>
      )}

      {/* Branch Filter Pills & Scoped Summary */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/15 bg-[#06130f] p-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBranch("all")}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              selectedBranch === "all"
                ? "bg-emerald-500 text-slate-950"
                : "bg-slate-950 text-slate-300 hover:text-white"
            }`}
          >
            All Branches (3)
          </button>
          {branches.map((br) => (
            <button
              key={br.id}
              type="button"
              onClick={() => {
                setSelectedBranch(br.id);
                if (typeof setActiveBranch === "function") {
                  setActiveBranch(br.name);
                }
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedBranch === br.id
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-950 text-slate-300 hover:text-white"
              }`}
            >
              {br.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-slate-400">Branch Sales: </span>
            <span className="font-extrabold text-emerald-300">
              {formatUSD(totals.branchSales)}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Branch Due: </span>
            <span className="font-extrabold text-amber-300">
              {formatUSD(totals.branchDue)}
            </span>
          </div>
        </div>
      </div>

      {/* Branch Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {visibleBranches.map((br) => (
          <div
            key={br.id}
            className="rounded-xl border border-emerald-500/20 bg-[#06130f]/90 p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                  <Building2 className="h-3.5 w-3.5 text-emerald-400" />
                  {br.type}
                </span>
                <h3 className="mt-1 text-sm font-bold text-white">{br.name}</h3>
                <p className="text-[11px] text-slate-400">
                  Lead: {br.manager}
                </p>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                {isOfflineSim ? "Queued" : br.terminalStatus}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/5 pt-3 text-xs">
              <div>
                <p className="text-[10px] text-slate-400">Sales</p>
                <p className="font-extrabold text-emerald-300">
                  {formatUSD(br.todaySales)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Due</p>
                <p className="font-extrabold text-amber-300">
                  {formatUSD(br.pendingDue)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Low Stock</p>
                <p className="font-extrabold text-white">
                  {br.lowStockCount} items
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Staff Activity Log + Quick Audit Entry */}
      <div className="rounded-xl border border-emerald-500/20 bg-[#06130f]/90 p-4">
        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">
              Recent Staff Activity & Sync Queue
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Role: {activeRole} ·{" "}
            {rolePermissions?.canEditSettings ? "Full Admin Access" : "Scoped Access"}
          </span>
        </div>

        <form onSubmit={handleLogActivity} className="mb-4 flex gap-2">
          <input
            type="text"
            value={newActivityNote}
            onChange={(e) => setNewActivityNote(e.target.value)}
            placeholder="Log a staff shift note or inventory check..."
            className="flex-1 rounded-xl border border-emerald-500/20 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
          >
            Log Action
          </button>
        </form>

        <div className="divide-y divide-white/5">
          {visibleActivities.map((act) => (
            <div
              key={act.id}
              className="flex flex-col justify-between gap-2 py-2.5 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-white">{act.action}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {act.staff} ({act.role}) ·{" "}
                  <span className="text-emerald-300">{act.branch}</span>
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                {typeof act.amount === "number" && (
                  <span className="font-bold text-emerald-300">
                    {formatUSD(act.amount)}
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    act.synced
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {act.synced ? "Synced" : "Pending Sync"}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="h-3 w-3" />
                  {act.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}