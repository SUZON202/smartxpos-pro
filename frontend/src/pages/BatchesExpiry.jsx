import React, { useMemo, useState } from "react";
import {
  ShieldAlert,
  Clock,
  Pill,
  Search,
  Plus,
  CheckCircle2,
  ArrowUpDown,
  PackageCheck,
  CalendarClock,
  Sparkles,
  Trash2,
  Building2,
  Tag,
} from "lucide-react";

const formatUSD = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toFixed(2)}`;
};

const getDaysRemaining = (expiryDateStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  const diffMs = exp.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

const getExpiryBadge = (daysLeft) => {
  if (daysLeft < 0) {
    return {
      label: `Expired (${Math.abs(daysLeft)}d ago)`,
      tone: "border-rose-500/40 bg-rose-500/15 text-rose-300",
      bucket: "expired",
    };
  }
  if (daysLeft <= 30) {
    return {
      label: `Near Expiry (${daysLeft}d left)`,
      tone: "border-amber-500/40 bg-amber-500/15 text-amber-300",
      bucket: "near",
    };
  }
  if (daysLeft <= 90) {
    return {
      label: `Watch (${daysLeft}d left)`,
      tone: "border-teal-400/35 bg-teal-500/10 text-teal-200",
      bucket: "watch",
    };
  }
  return {
    label: `Safe (${daysLeft}d left)`,
    tone: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
    bucket: "safe",
  };
};

export default function BatchesExpiry({
  batches = [],
  onAddBatch,
  onDispenseBatch,
  onDeleteBatch,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [formulationFilter, setFormulationFilter] = useState("all"); // all | generic | brand
  const [fefoEnabled, setFefoEnabled] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");

  const [formState, setFormState] = useState({
    batchNumber: "",
    medicineName: "",
    genericName: "",
    formulationType: "Brand", // Brand | Generic
    supplier: "MedCore Pharma",
    mfgDate: "2026-01-15",
    expiryDate: "2027-06-30",
    costPrice: "",
    mrp: "",
    stockQty: "",
    unit: "Strip",
  });

  // Unique Suppliers list for filter dropdown
  const supplierOptions = useMemo(() => {
    const set = new Set(["MedCore Pharma"]);
    batches.forEach((b) => {
      if (b && b.supplier) {
        set.add(String(b.supplier).trim());
      }
    });
    return Array.from(set);
  }, [batches]);

  // Urgent / Near-Expiry & Expired batches for top highlighted warning banner
  const urgentBatches = useMemo(() => {
    return batches
      .map((b) => ({
        ...b,
        daysLeft: getDaysRemaining(b.expiryDate),
      }))
      .filter((b) => b.daysLeft <= 30)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [batches]);

  const enrichedBatches = useMemo(() => {
    const mapped = batches.map((b) => {
      const daysLeft = getDaysRemaining(b.expiryDate);
      const badge = getExpiryBadge(daysLeft);
      const stockCostValue = b.costPrice * b.stockQty;
      const stockRetailValue = b.mrp * b.stockQty;
      const potentialProfit = (b.mrp - b.costPrice) * b.stockQty;
      const formulationType =
        b.formulationType ||
        (String(b.genericName || "").toLowerCase().includes("generic")
          ? "Generic"
          : "Brand");

      return {
        ...b,
        formulationType,
        daysLeft,
        badge,
        stockCostValue,
        stockRetailValue,
        potentialProfit,
      };
    });

    const filtered = mapped.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.medicineName.toLowerCase().includes(q) ||
        item.batchNumber.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.supplier.toLowerCase().includes(q) ||
        String(item.formulationType).toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (
        supplierFilter !== "all" &&
        String(item.supplier).toLowerCase() !== supplierFilter.toLowerCase()
      ) {
        return false;
      }

      if (
        formulationFilter !== "all" &&
        String(item.formulationType).toLowerCase() !==
          formulationFilter.toLowerCase()
      ) {
        return false;
      }

      if (statusFilter === "all") return true;
      if (statusFilter === "alert") {
        return item.daysLeft <= 30;
      }
      return item.badge.bucket === statusFilter;
    });

    if (fefoEnabled) {
      return [...filtered].sort((a, b) => a.daysLeft - b.daysLeft);
    }
    return filtered;
  }, [
    batches,
    searchQuery,
    statusFilter,
    supplierFilter,
    formulationFilter,
    fefoEnabled,
  ]);

  const summary = useMemo(() => {
    let alertCount = 0;
    let totalStockValue = 0;
    let totalProfitValue = 0;

    batches.forEach((b) => {
      const days = getDaysRemaining(b.expiryDate);
      if (days <= 30) alertCount += 1;
      totalStockValue += b.costPrice * b.stockQty;
      totalProfitValue += (b.mrp - b.costPrice) * b.stockQty;
    });

    return {
      totalBatches: batches.length,
      alertCount,
      totalStockValue,
      totalProfitValue,
    };
  }, [batches]);

  const handleAddBatch = (e) => {
    e.preventDefault();
    const batchNo = formState.batchNumber.trim().toUpperCase();
    const medName = formState.medicineName.trim();

    if (!batchNo || !medName) {
      setStatusBanner("Please enter both Batch Number and Medicine Name.");
      return;
    }

    const cost = Math.max(0, Number(formState.costPrice) || 0);
    const mrp = Math.max(cost, Number(formState.mrp) || cost);
    const qty = Math.max(1, parseInt(formState.stockQty, 10) || 1);

    const newBatch = {
      id: `bat-${Date.now()}`,
      batchNumber: batchNo,
      medicineName: medName,
      genericName: formState.genericName.trim() || "General Formulation",
      formulationType: formState.formulationType || "Brand",
      supplier: formState.supplier.trim() || "Direct Supplier",
      mfgDate: formState.mfgDate || "2026-01-01",
      expiryDate: formState.expiryDate || "2027-06-30",
      costPrice: cost,
      mrp,
      stockQty: qty,
      unit: formState.unit,
    };

    if (typeof onAddBatch === "function") {
      onAddBatch(newBatch);
    }

    setFormState({
      batchNumber: "",
      medicineName: "",
      genericName: "",
      formulationType: "Brand",
      supplier: "MedCore Pharma",
      mfgDate: "2026-01-15",
      expiryDate: "2027-06-30",
      costPrice: "",
      mrp: "",
      stockQty: "",
      unit: "Strip",
    });
    setShowAddForm(false);
    setStatusBanner(
      `Batch #${batchNo} (${medName} · ${newBatch.formulationType}) added & synced with POS catalog.`
    );
  };

  const handleDispenseFEFO = (batch, qtyToPick = 1) => {
    if (!batch || batch.stockQty <= 0) return;
    const nextQty = Math.max(0, batch.stockQty - qtyToPick);
    if (typeof onDispenseBatch === "function") {
      onDispenseBatch(batch.id, qtyToPick);
    }
    setStatusBanner(
      `Picked ${qtyToPick} ${batch.unit} from Batch #${batch.batchNumber} (${batch.medicineName}). Remaining: ${nextQty} ${batch.unit}.`
    );
  };

  const handleDeleteBatch = (batchId, batchNo) => {
    if (typeof onDeleteBatch === "function") {
      onDeleteBatch(batchId);
    }
    setStatusBanner(`Removed Batch #${batchNo} from active batch register.`);
  };

  return (
    <div id="batches-expiry" className="space-y-6 pb-12 text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#071812] via-[#091e16] to-[#06120e] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>SMART PHARMACY & FEFO EXPIRY CONTROL</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Medicine Batches & Expiry Alerts
          </h1>
          <p className="text-xs text-slate-300 sm:text-sm">
            Prioritize earliest-expiring medicine batches (FEFO), monitor 30-day
            expiry alerts, and track batch cost vs. profit in USD ($).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFefoEnabled((prev) => !prev)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
              fefoEnabled
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                : "border-white/15 bg-slate-950 text-slate-300"
            }`}
          >
            <ArrowUpDown className="h-4 w-4 text-emerald-400" />
            <span>{fefoEnabled ? "FEFO Sort: ON" : "FEFO Sort: OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>{showAddForm ? "Close Form" : "Add New Batch"}</span>
          </button>
        </div>
      </div>

      {/* শীর্ষে হাইলাইটেড সতর্কবার্তা: কাছাকাছি মেয়াদোত্তীর্ণ ও মেয়াদোত্তীর্ণ ওষুধ */}
      {urgentBatches.length > 0 && (
        <div className="rounded-2xl border-2 border-amber-400/50 bg-gradient-to-r from-rose-950/55 via-amber-950/55 to-[#161208] p-4 shadow-lg shadow-amber-950/30">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-xl border border-amber-400/40 bg-amber-500/20 p-2 text-amber-300">
                <ShieldAlert className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                    URGENT EXPIRY WARNING
                  </span>
                  <h2 className="text-sm font-extrabold text-white sm:text-base">
                    {urgentBatches.length} Medicine Batch
                    {urgentBatches.length > 1 ? "es" : ""} Expiring Within 30
                    Days or Expired
                  </h2>
                </div>
                <p className="mt-1 text-xs text-amber-100/85">
                  Dispense via FEFO first or return near-expiry/expired batches
                  to supplier to prevent financial loss.
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {urgentBatches.slice(0, 5).map((item) => (
                    <span
                      key={item.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        item.daysLeft < 0
                          ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
                          : "border-amber-400/40 bg-amber-500/15 text-amber-200"
                      }`}
                    >
                      <span>{item.medicineName}</span>
                      <span className="font-mono text-[10px] opacity-80">
                        (#{item.batchNumber})
                      </span>
                      <span className="font-bold">
                        ·{" "}
                        {item.daysLeft < 0
                          ? `Expired ${Math.abs(item.daysLeft)}d ago`
                          : `${item.daysLeft}d left`}
                      </span>
                    </span>
                  ))}
                  {urgentBatches.length > 5 && (
                    <span className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                      +{urgentBatches.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStatusFilter("alert")}
              className="shrink-0 cursor-pointer rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              View Urgent Batches
            </button>
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Medicine Batches</span>
            <Pill className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {summary.totalBatches} Batches
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            FEFO batch tracking enabled
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Expiry & Near-Expiry Alerts</span>
            <ShieldAlert className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-300">
            {summary.alertCount} Alerts
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Expired or expiring within 30 days
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Batch Stock Cost Value</span>
            <PackageCheck className="h-4 w-4 text-teal-300" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {formatUSD(summary.totalStockValue)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Total purchase cost on shelf
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Projected Batch Profit</span>
            <CalendarClock className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-300">
            {formatUSD(summary.totalProfitValue)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            At full MRP sell-through
          </p>
        </div>
      </div>

      {/* Add New Medicine Batch Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddBatch}
          className="space-y-4 rounded-2xl border border-emerald-400/30 bg-[#06130f]/95 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
            <h2 className="text-base font-bold text-white">
              Register New Pharmacy Batch
            </h2>
            <span className="text-xs text-emerald-300">
              Auto-calculates FEFO priority & expiry alert
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] text-slate-400">
                Batch Number *
              </label>
              <input
                type="text"
                required
                value={formState.batchNumber}
                onChange={(e) =>
                  setFormState({ ...formState, batchNumber: e.target.value })
                }
                placeholder="e.g. NP-209"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Medicine Name *
              </label>
              <input
                type="text"
                required
                value={formState.medicineName}
                onChange={(e) =>
                  setFormState({ ...formState, medicineName: e.target.value })
                }
                placeholder="e.g. Paracetamol 500mg"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Generic Name
              </label>
              <input
                type="text"
                value={formState.genericName}
                onChange={(e) =>
                  setFormState({ ...formState, genericName: e.target.value })
                }
                placeholder="e.g. Acetaminophen"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Generic vs Brand
              </label>
              <select
                value={formState.formulationType}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    formulationType: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="Brand">Brand Medicine</option>
                <option value="Generic">Generic Medicine</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Supplier
              </label>
              <input
                type="text"
                value={formState.supplier}
                onChange={(e) =>
                  setFormState({ ...formState, supplier: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Mfg Date
              </label>
              <input
                type="date"
                value={formState.mfgDate}
                onChange={(e) =>
                  setFormState({ ...formState, mfgDate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Expiry Date *
              </label>
              <input
                type="date"
                required
                value={formState.expiryDate}
                onChange={(e) =>
                  setFormState({ ...formState, expiryDate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Cost Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formState.costPrice}
                onChange={(e) =>
                  setFormState({ ...formState, costPrice: e.target.value })
                }
                placeholder="0.00"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                MRP Sell Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formState.mrp}
                onChange={(e) =>
                  setFormState({ ...formState, mrp: e.target.value })
                }
                placeholder="0.00"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Stock Qty
              </label>
              <input
                type="number"
                min="1"
                value={formState.stockQty}
                onChange={(e) =>
                  setFormState({ ...formState, stockQty: e.target.value })
                }
                placeholder="20"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Unit Type
              </label>
              <select
                value={formState.unit}
                onChange={(e) =>
                  setFormState({ ...formState, unit: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="Strip">Strip</option>
                <option value="Box">Box</option>
                <option value="Bottle">Bottle</option>
                <option value="Piece">Piece</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Save Batch
            </button>
          </div>
        </form>
      )}

      {/* Search, Supplier Filter, Generic vs Brand Filter & Expiry Status Filters */}
      <div className="space-y-3 rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search medicine, batch #, generic, supplier..."
              className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/90 py-2.5 pr-4 pl-10 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none sm:text-sm"
            />
          </div>

          {/* Supplier Filter Dropdown */}
          <div className="relative lg:col-span-3">
            <Building2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-400" />
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              aria-label="Filter by Supplier"
              className="w-full cursor-pointer rounded-xl border border-emerald-500/20 bg-slate-950/90 py-2.5 pr-3 pl-9 text-xs font-semibold text-slate-200 focus:border-emerald-400 focus:outline-none"
            >
              <option value="all">All Suppliers</option>
              {supplierOptions.map((sup) => (
                <option key={sup} value={sup}>
                  Supplier: {sup}
                </option>
              ))}
            </select>
          </div>

          {/* Generic vs Brand Filter */}
          <div className="flex items-center gap-1 rounded-xl border border-emerald-500/20 bg-slate-950/90 p-1 text-xs lg:col-span-4">
            {[
              { key: "all", label: "All Types" },
              { key: "generic", label: "Generic" },
              { key: "brand", label: "Brand" },
            ].map((typeTab) => (
              <button
                key={typeTab.key}
                type="button"
                onClick={() => setFormulationFilter(typeTab.key)}
                className={`flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 font-semibold transition ${
                  formulationFilter === typeTab.key
                    ? "bg-emerald-500 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {typeTab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Expiry Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-slate-950/90 p-1 text-xs">
          {[
            { key: "all", label: "All Batches" },
            { key: "alert", label: "Expiry Alerts (≤30d)" },
            { key: "near", label: "Near Expiry" },
            { key: "expired", label: "Expired" },
            { key: "safe", label: "Safe Stock" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`flex-1 cursor-pointer rounded-lg px-3 py-2 font-semibold whitespace-nowrap transition ${
                statusFilter === tab.key
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {statusBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-xs font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Batches Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#081510]/90 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-emerald-500/15 bg-emerald-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-300">
              <tr>
                <th className="px-4 py-3.5">FEFO Rank</th>
                <th className="px-4 py-3.5">Medicine, Generic & Type</th>
                <th className="px-4 py-3.5">Batch & Supplier</th>
                <th className="px-4 py-3.5">Expiry & Alert</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Cost / MRP</th>
                <th className="px-4 py-3.5 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {enrichedBatches.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-xs text-slate-400"
                  >
                    No medicine batches match your current filter.
                  </td>
                </tr>
              ) : (
                enrichedBatches.map((row, index) => (
                  <tr
                    key={row.id}
                    className="transition hover:bg-emerald-950/30"
                  >
                    <td className="px-4 py-3.5 font-mono font-bold text-emerald-300">
                      #{index + 1}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-white">
                          {row.medicineName}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                            row.formulationType === "Generic"
                              ? "border-sky-400/35 bg-sky-500/15 text-sky-300"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          }`}
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {row.formulationType}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Generic: {row.genericName}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-200">
                        Batch: {row.batchNumber}
                      </span>
                      <p className="mt-1 text-[11px] font-medium text-slate-300">
                        Supplier: {row.supplier}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{row.expiryDate}</span>
                      </div>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${row.badge.tone}`}
                      >
                        {row.daysLeft <= 30 && (
                          <ShieldAlert className="h-3 w-3" />
                        )}
                        {row.badge.label}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="text-xs font-bold text-white">
                        {row.stockQty} {row.unit}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Value: {formatUSD(row.stockCostValue)}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="text-xs font-bold text-emerald-300">
                        MRP: {formatUSD(row.mrp)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Cost: {formatUSD(row.costPrice)}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={row.stockQty <= 0}
                          onClick={() => handleDispenseFEFO(row, 1)}
                          className="cursor-pointer rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Pick 1 {row.unit}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteBatch(row.id, row.batchNumber)
                          }
                          title="Delete Batch"
                          className="cursor-pointer rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}