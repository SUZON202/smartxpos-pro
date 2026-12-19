import React, { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  Store,
  Pill,
  ShoppingCart,
  Shirt,
  Cpu,
  ArrowRight,
  Play,
  Menu,
  X,
  Building2,
  Shield,
  HelpCircle,
} from "lucide-react";

const fallbackBranches = [
  { id: "main-store", name: "Main Store" },
  { id: "branch-2", name: "Branch 2" },
  { id: "branch-3", name: "Branch 3" },
];

const fallbackRoleTabs = {
  Admin: [
    "home",
    "about",
    "dashboard",
    "pos",
    "products",
    "batches",
    "purchases",
    "customers",
    "reports",
    "settings",
    "features",
    "faq",
    "contact",
  ],
  Pharmacist: [
    "home",
    "about",
    "dashboard",
    "pos",
    "products",
    "batches",
    "purchases",
    "customers",
    "faq",
    "contact",
  ],
  Cashier: ["home", "pos", "products", "customers", "faq", "contact"],
};

export default function TopHeader({
  siteName = "SmartPOS Pro",
  siteLogo = "",
  activeMode = "All",
  activeTab = "home",
  onSelectMode,
  onNavigate,
  onOpenAdminDemo,
  onOpenWalkthrough,
}) {
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localBranch, setLocalBranch] = useState("Main Store");
  const [localRole, setLocalRole] = useState("Admin");
  const dropdownRef = useRef(null);

  // Safely read StoreContext if wrapped inside StoreProvider
  let storeCtx = null;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { useStore } = require("../context/StoreContext");
    // eslint-disable-next-line react-hooks/rules-of-hooks
    storeCtx = useStore();
  } catch {
    storeCtx = null;
  }

  const branches =
    Array.isArray(storeCtx?.branches) && storeCtx.branches.length > 0
      ? storeCtx.branches
      : fallbackBranches;

  const activeBranch = storeCtx?.activeBranch || localBranch;
  const setActiveBranch = storeCtx?.setActiveBranch || setLocalBranch;

  const activeRole = storeCtx?.activeRole || localRole;
  const setActiveRole = storeCtx?.setActiveRole || setLocalRole;

  const isTabAllowedForRole = (tabId) => {
    if (!tabId) return true;
    if (typeof storeCtx?.canAccessTab === "function") {
      return storeCtx.canAccessTab(tabId);
    }
    const allowed = fallbackRoleTabs[activeRole] || fallbackRoleTabs.Admin;
    return allowed.includes(tabId);
  };

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIndustriesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const industryItems = [
    {
      label: "Fashion & Boutique",
      mode: "Retail",
      route: "products",
      icon: Shirt,
    },
    {
      label: "Pharmacy",
      mode: "Pharmacy",
      route: "batches",
      icon: Pill,
    },
    {
      label: "Grocery & Superstore",
      mode: "Retail",
      route: "pos",
      icon: ShoppingCart,
    },
    {
      label: "Electronics & Hardware",
      mode: "Retail",
      route: "products",
      icon: Cpu,
    },
  ];

  const handleSafeNavigate = (route) => {
    if (!route) return;
    if (!isTabAllowedForRole(route)) {
      const fallbackRoute = isTabAllowedForRole("pos") ? "pos" : "home";
      onNavigate && onNavigate(fallbackRoute);
      return;
    }
    onNavigate && onNavigate(route);
  };

  const handleIndustryClick = (item) => {
    if (onSelectMode && item.mode) {
      onSelectMode(item.mode);
    }
    if (item.route) {
      handleSafeNavigate(item.route);
    }
    setIndustriesOpen(false);
    setMobileMenuOpen(false);
  };

  const handleRoleChange = (nextRole) => {
    setActiveRole(nextRole);
    const allowedTabs = fallbackRoleTabs[nextRole] || fallbackRoleTabs.Admin;
    if (activeTab && !allowedTabs.includes(activeTab)) {
      const safeTarget = allowedTabs.includes("pos") ? "pos" : "home";
      onNavigate && onNavigate(safeTarget);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/90 bg-[#050b09]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Small Logo + Site Name */}
        <button
          type="button"
          onClick={() => handleSafeNavigate("home")}
          className="flex cursor-pointer items-center gap-2.5 text-left focus:outline-none"
        >
          {siteLogo ? (
            <img
              src={siteLogo}
              alt={siteName}
              className="h-7 w-7 rounded-lg border border-emerald-500/30 object-cover"
            />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 shadow-sm">
              <Store className="h-4 w-4" />
            </span>
          )}
          <span className="text-base font-extrabold tracking-tight text-white sm:text-lg">
            {siteName}
          </span>
        </button>

        {/* Center: Navigation Links + Industries Dropdown */}
        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-300 md:flex">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIndustriesOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 py-2 text-slate-200 transition hover:text-emerald-400"
            >
              <span>Industries</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  industriesOpen ? "rotate-180 text-emerald-400" : ""
                }`}
              />
            </button>

            {industriesOpen && (
              <div className="absolute left-0 mt-2 w-60 rounded-xl border border-slate-700/90 bg-[#0b1217] p-2 shadow-2xl">
                {industryItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleIndustryClick(item)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-slate-200 transition hover:bg-emerald-500/15 hover:text-emerald-300"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-emerald-400">
                        <IconComponent className="h-4 w-4" />
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isTabAllowedForRole("dashboard") && (
            <button
              type="button"
              onClick={() => handleSafeNavigate("dashboard")}
              className="cursor-pointer transition hover:text-emerald-400"
            >
              Dashboard
            </button>
          )}

          {isTabAllowedForRole("pos") && (
            <button
              type="button"
              onClick={() => handleSafeNavigate("pos")}
              className="cursor-pointer transition hover:text-emerald-400"
            >
              POS Billing
            </button>
          )}

          {isTabAllowedForRole("products") && (
            <button
              type="button"
              onClick={() => handleSafeNavigate("products")}
              className="cursor-pointer transition hover:text-emerald-400"
            >
              Inventory
            </button>
          )}

          {isTabAllowedForRole("reports") && (
            <button
              type="button"
              onClick={() => handleSafeNavigate("reports")}
              className="cursor-pointer transition hover:text-emerald-400"
            >
              Reports
            </button>
          )}
        </nav>

        {/* Right: Branch Switcher, Role Switcher & Action Buttons */}
        <div className="hidden items-center gap-2 md:flex">
          {/* Branch Switcher */}
          <div className="hidden items-center gap-1 rounded-lg border border-emerald-500/25 bg-slate-900/90 px-2 py-1.5 text-xs xl:flex">
            <Building2 className="h-3.5 w-3.5 text-emerald-400" />
            <select
              value={activeBranch}
              onChange={(e) => setActiveBranch(e.target.value)}
              aria-label="Branch Switcher"
              className="cursor-pointer bg-transparent font-semibold text-emerald-200 focus:outline-none"
            >
              {branches.map((br) => (
                <option
                  key={br.id || br.name}
                  value={br.name}
                  className="bg-slate-900 text-white"
                >
                  {br.name}
                </option>
              ))}
            </select>
          </div>

          {/* Role Switcher (Admin / Pharmacist / Cashier) */}
          <div className="hidden items-center gap-1 rounded-lg border border-sky-500/25 bg-slate-900/90 px-2 py-1.5 text-xs xl:flex">
            <Shield className="h-3.5 w-3.5 text-sky-400" />
            <select
              value={activeRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              aria-label="Role Switcher"
              className="cursor-pointer bg-transparent font-semibold text-sky-200 focus:outline-none"
            >
              <option value="Admin" className="bg-slate-900 text-white">
                Admin
              </option>
              <option value="Pharmacist" className="bg-slate-900 text-white">
                Pharmacist
              </option>
              <option value="Cashier" className="bg-slate-900 text-white">
                Cashier
              </option>
            </select>
          </div>

          <span className="hidden rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[11px] font-semibold text-emerald-300 2xl:inline-block">
            {activeMode} Mode
          </span>

          <button
            type="button"
            onClick={() => onOpenWalkthrough && onOpenWalkthrough()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-white"
          >
            <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAdminDemo && onOpenAdminDemo()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
          >
            <Play className="h-3.5 w-3.5 text-emerald-400" />
            <span>Admin Demo</span>
          </button>

          <button
            type="button"
            onClick={() => handleSafeNavigate("pos")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <span>Start POS</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 hover:text-white md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="space-y-3 border-t border-slate-800 bg-[#070f0d] px-4 py-4 md:hidden">
          {/* Mobile Branch & Role Switchers */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-slate-900 px-2.5 py-2">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <select
                value={activeBranch}
                onChange={(e) => setActiveBranch(e.target.value)}
                aria-label="Mobile Branch Switcher"
                className="w-full bg-transparent font-semibold text-emerald-200 focus:outline-none"
              >
                {branches.map((br) => (
                  <option
                    key={br.id || br.name}
                    value={br.name}
                    className="bg-slate-900 text-white"
                  >
                    {br.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 rounded-lg border border-sky-500/25 bg-slate-900 px-2.5 py-2">
              <Shield className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <select
                value={activeRole}
                onChange={(e) => handleRoleChange(e.target.value)}
                aria-label="Mobile Role Switcher"
                className="w-full bg-transparent font-semibold text-sky-200 focus:outline-none"
              >
                <option value="Admin" className="bg-slate-900 text-white">
                  Admin
                </option>
                <option value="Pharmacist" className="bg-slate-900 text-white">
                  Pharmacist
                </option>
                <option value="Cashier" className="bg-slate-900 text-white">
                  Cashier
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Industries
            </p>
            {industryItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleIndustryClick(item)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs font-medium text-slate-200 hover:bg-slate-900"
                >
                  <IconComponent className="h-4 w-4 text-emerald-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs font-medium">
            {isTabAllowedForRole("dashboard") && (
              <button
                type="button"
                onClick={() => {
                  handleSafeNavigate("dashboard");
                  setMobileMenuOpen(false);
                }}
                className="cursor-pointer rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-slate-200"
              >
                Dashboard
              </button>
            )}
            {isTabAllowedForRole("pos") && (
              <button
                type="button"
                onClick={() => {
                  handleSafeNavigate("pos");
                  setMobileMenuOpen(false);
                }}
                className="cursor-pointer rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-slate-200"
              >
                POS Billing
              </button>
            )}
            {isTabAllowedForRole("products") && (
              <button
                type="button"
                onClick={() => {
                  handleSafeNavigate("products");
                  setMobileMenuOpen(false);
                }}
                className="cursor-pointer rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-slate-200"
              >
                Inventory
              </button>
            )}
            {isTabAllowedForRole("reports") && (
              <button
                type="button"
                onClick={() => {
                  handleSafeNavigate("reports");
                  setMobileMenuOpen(false);
                }}
                className="cursor-pointer rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-left text-slate-200"
              >
                Reports
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                onOpenWalkthrough && onOpenWalkthrough();
                setMobileMenuOpen(false);
              }}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-emerald-200"
            >
              <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
              <span>Guide</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAdminDemo && onOpenAdminDemo();
                setMobileMenuOpen(false);
              }}
              className="flex-1 cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
            >
              Admin Demo
            </button>
            <button
              type="button"
              onClick={() => {
                handleSafeNavigate("pos");
                setMobileMenuOpen(false);
              }}
              className="flex-1 cursor-pointer rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950"
            >
              Start POS
            </button>
          </div>
        </div>
      )}
    </header>
  );
}