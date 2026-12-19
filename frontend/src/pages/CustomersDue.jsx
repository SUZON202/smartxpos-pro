import React, { useMemo, useState } from "react";
import {
  Users,
  Award,
  DollarSign,
  Search,
  Plus,
  CheckCircle2,
  Sparkles,
  Phone,
  Wallet,
  Gift,
  Trash2,
} from "lucide-react";

const formatUSD = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toFixed(2)}`;
};

const getTierStyle = (tier) => {
  if (tier === "Gold") {
    return "border-amber-400/40 bg-amber-500/15 text-amber-300";
  }
  if (tier === "Silver") {
    return "border-teal-300/35 bg-teal-500/15 text-teal-200";
  }
  return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
};

const computeTier = (points) => {
  if (points >= 400) return "Gold";
  if (points >= 180) return "Silver";
  return "Bronze";
};

export default function CustomersDue({
  customers = [],
  onAddCustomer,
  onCollectDue,
  onRedeemPoints,
  onDeleteCustomer,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dueFilter, setDueFilter] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [bannerText, setBannerText] = useState("");
  const [collectAmounts, setCollectAmounts] = useState({});

  const [formState, setFormState] = useState({
    name: "",
    phone: "",
    segment: "Retail & Grocery",
    openingDue: "",
    openingPoints: "50",
  });

  const filteredCustomers = useMemo(() => {
    return customers.filter((cus) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        cus.name.toLowerCase().includes(q) ||
        cus.phone.toLowerCase().includes(q) ||
        cus.segment.toLowerCase().includes(q) ||
        cus.tier.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (dueFilter === "with-due") return cus.dueBalance > 0;
      if (dueFilter === "cleared") return cus.dueBalance <= 0;
      return true;
    });
  }, [customers, searchQuery, dueFilter]);

  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const totalDue = customers.reduce((sum, c) => sum + c.dueBalance, 0);
    const totalPoints = customers.reduce((sum, c) => sum + c.points, 0);
    const vipCount = customers.filter((c) => c.tier === "Gold").length;

    return {
      totalCustomers,
      totalDue,
      totalPoints,
      vipCount,
    };
  }, [customers]);

  const handleAddCustomer = (e) => {
    e.preventDefault();
    const cleanName = formState.name.trim();
    if (!cleanName) {
      setBannerText("Please enter a customer name.");
      return;
    }

    const dueVal = Math.max(0, Number(formState.openingDue) || 0);
    const ptsVal = Math.max(0, parseInt(formState.openingPoints, 10) || 0);

    const created = {
      id: `cus-${Date.now()}`,
      name: cleanName,
      phone: formState.phone.trim() || "No phone provided",
      segment: formState.segment,
      tier: computeTier(ptsVal),
      points: ptsVal,
      totalSpend: dueVal,
      dueBalance: dueVal,
      lastVisit: new Date().toISOString().slice(0, 10),
    };

    if (typeof onAddCustomer === "function") {
      onAddCustomer(created);
    }

    setFormState({
      name: "",
      phone: "",
      segment: "Retail & Grocery",
      openingDue: "",
      openingPoints: "50",
    });
    setShowAddForm(false);
    setBannerText(
      `Added customer "${created.name}" with ${created.points} pts and ${formatUSD(
        created.dueBalance
      )} due.`
    );
  };

  const handleCollectDue = (cus, fullDue = false) => {
    if (!cus || cus.dueBalance <= 0) return;

    const rawInput = Number(collectAmounts[cus.id]);
    const payAmt = fullDue
      ? cus.dueBalance
      : Math.max(0, Math.min(rawInput || cus.dueBalance, cus.dueBalance));

    if (payAmt <= 0) return;

    const remainingDue = Math.max(
      0,
      Number((cus.dueBalance - payAmt).toFixed(2))
    );
    const earnedPts = Math.round(payAmt * 2);

    if (typeof onCollectDue === "function") {
      onCollectDue(cus.id, payAmt);
    }

    setBannerText(
      `Collected ${formatUSD(payAmt)} from ${cus.name} (+${earnedPts} loyalty pts). Remaining due: ${formatUSD(remainingDue)}.`
    );
    setCollectAmounts((prev) => ({ ...prev, [cus.id]: "" }));
  };

  const handleRedeemPoints = (cus) => {
    if (!cus || cus.points < 100) {
      setBannerText(
        `At least 100 loyalty points are required to redeem a $5.00 credit.`
      );
      return;
    }

    const creditApplied = Math.min(5.0, cus.dueBalance);

    if (typeof onRedeemPoints === "function") {
      onRedeemPoints(cus.id);
    }

    setBannerText(
      `Redeemed 100 pts for ${cus.name} (${formatUSD(
        creditApplied > 0 ? creditApplied : 5.0
      )} loyalty reward applied).`
    );
  };

  const handleDeleteCustomer = (customerId, name) => {
    if (typeof onDeleteCustomer === "function") {
      onDeleteCustomer(customerId);
    }
    setBannerText(`Removed customer "${name}" from directory.`);
  };

  return (
    <div id="customers-due" className="space-y-6 pb-12 text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#071812] via-[#091e16] to-[#06120e] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>CUSTOMER LOYALTY & DUE LEDGER</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Customers, Loyalty Points & Due Balance
          </h1>
          <p className="text-xs text-slate-300 sm:text-sm">
            Track customer credit/due balances, collect payments in USD ($),
            and reward repeat Retail & Pharmacy buyers with loyalty points.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          <span>{showAddForm ? "Close Form" : "Add Customer"}</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Customers</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {stats.totalCustomers} Profiles
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            Retail & Pharmacy accounts
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Due Receivable</span>
            <DollarSign className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-300">
            {formatUSD(stats.totalDue)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Pending customer balances
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Loyalty Points</span>
            <Award className="h-4 w-4 text-teal-300" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {stats.totalPoints} pts
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            100 pts = $5.00 reward credit
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Gold Tier Members</span>
            <Gift className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-300">
            {stats.vipCount} VIPs
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            High-value repeat buyers
          </p>
        </div>
      </div>

      {/* Add Customer Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustomer}
          className="space-y-4 rounded-2xl border border-emerald-400/30 bg-[#06130f]/95 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
            <h2 className="text-base font-bold text-white">
              Add New Customer Profile
            </h2>
            <span className="text-xs text-emerald-300">
              Auto-assigns tier based on loyalty points
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-[11px] text-slate-400">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) =>
                  setFormState({ ...formState, name: e.target.value })
                }
                placeholder="e.g. Ethan Brooks"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Phone Number
              </label>
              <input
                type="text"
                value={formState.phone}
                onChange={(e) =>
                  setFormState({ ...formState, phone: e.target.value })
                }
                placeholder="+1 (555) 234-5678"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Business Segment
              </label>
              <select
                value={formState.segment}
                onChange={(e) =>
                  setFormState({ ...formState, segment: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="Retail & Grocery">Retail & Grocery</option>
                <option value="Pharmacy & Wellness">Pharmacy & Wellness</option>
                <option value="All-in-One Regular">All-in-One Regular</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Opening Due ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formState.openingDue}
                onChange={(e) =>
                  setFormState({ ...formState, openingDue: e.target.value })
                }
                placeholder="0.00"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Starting Points
              </label>
              <input
                type="number"
                min="0"
                value={formState.openingPoints}
                onChange={(e) =>
                  setFormState({ ...formState, openingPoints: e.target.value })
                }
                placeholder="50"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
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
              Save Customer
            </button>
          </div>
        </form>
      )}

      {/* Search & Due Status Filter */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4 lg:grid-cols-12">
        <div className="relative lg:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer name, phone, segment, tier..."
            className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/90 py-2.5 pr-4 pl-10 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-emerald-500/20 bg-slate-950/90 p-1 text-xs lg:col-span-6">
          {[
            { key: "all", label: "All Customers" },
            { key: "with-due", label: "Due Pending" },
            { key: "cleared", label: "Zero Due" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDueFilter(tab.key)}
              className={`flex-1 cursor-pointer rounded-lg px-3 py-2 font-semibold transition ${
                dueFilter === tab.key
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {bannerText && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-xs font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{bannerText}</span>
        </div>
      )}

      {/* Customer Loyalty & Due Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#081510]/90 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-emerald-500/15 bg-emerald-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-300">
              <tr>
                <th className="px-4 py-3.5">Customer & Contact</th>
                <th className="px-4 py-3.5">Loyalty Tier & Points</th>
                <th className="px-4 py-3.5">Total Spend</th>
                <th className="px-4 py-3.5">Due Balance</th>
                <th className="px-4 py-3.5">Collect Due ($)</th>
                <th className="px-4 py-3.5 text-right">Rewards & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-slate-400"
                  >
                    No customer accounts match your current filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cus) => (
                  <tr
                    key={cus.id}
                    className="transition hover:bg-emerald-950/30"
                  >
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-bold text-white">{cus.name}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Phone className="h-3 w-3" />
                        {cus.phone} · {cus.segment}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getTierStyle(
                          cus.tier
                        )}`}
                      >
                        <Award className="h-3 w-3" />
                        {cus.tier}
                      </span>
                      <p className="mt-1 text-xs font-bold text-emerald-300">
                        {cus.points} pts
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="text-xs font-bold text-white">
                        {formatUSD(cus.totalSpend)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Last: {cus.lastVisit}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`text-sm font-extrabold ${
                          cus.dueBalance > 0
                            ? "text-amber-300"
                            : "text-emerald-300"
                        }`}
                      >
                        {formatUSD(cus.dueBalance)}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      {cus.dueBalance > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max={cus.dueBalance}
                            value={collectAmounts[cus.id] ?? ""}
                            onChange={(e) =>
                              setCollectAmounts((prev) => ({
                                ...prev,
                                [cus.id]: e.target.value,
                              }))
                            }
                            placeholder={cus.dueBalance.toFixed(2)}
                            className="w-20 rounded-lg border border-emerald-500/25 bg-slate-950 px-2 py-1.5 text-xs text-white focus:border-emerald-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleCollectDue(cus, false)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-emerald-400"
                          >
                            <Wallet className="h-3 w-3" />
                            <span>Pay</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCollectDue(cus, true)}
                            className="cursor-pointer rounded-lg border border-emerald-500/30 bg-emerald-950/60 px-2 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/50"
                          >
                            Full
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          Cleared
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRedeemPoints(cus)}
                          disabled={cus.points < 100}
                          className="cursor-pointer rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-900/50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Redeem 100 pts
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomer(cus.id, cus.name)}
                          title="Delete Customer"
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