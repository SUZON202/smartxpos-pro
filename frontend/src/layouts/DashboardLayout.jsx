import { useState, useRef, useEffect } from "react";
import {
  Home,
  Info,
  LayoutDashboard,
  ShoppingCart,
  Package,
  AlertTriangle,
  Truck,
  Users,
  BarChart3,
  Settings,
  Layers,
  HelpCircle,
  Mail,
  Sun,
  Moon,
  ChevronDown,
  Store,
  Pill,
  Shirt,
  Cpu,
  ArrowRight,
  Play,
  Menu,
  X,
} from "lucide-react";

function renderBrandNameWithBlueX(name = "SmartxPOS Pro") {
  const text = String(name || "SmartxPOS Pro");
  const parts = text.split(/(x)/gi);

  return parts.map((part, idx) =>
    part.toLowerCase() === "x" ? (
      <span key={idx} className="text-sky-400">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

// যেসব পেজ Public Marketing Mode-এ চলবে (এগুলোতে বাম পাশের Admin Sidebar লুকানো থাকবে)
const PUBLIC_TABS = ["home", "about", "features", "faq", "contact"];

export default function DashboardLayout({
  children,
  activeTab = "home",
  onSelectTab,
  storeMode = "all",
  onChangeStoreMode,
  theme = "dark",
  onToggleTheme,
  siteName = "SmartxPOS Pro",
  siteLogo = "",
  onOpenAdminDemo,
  onOpenWalkthrough,
}) {
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isPublicPage = PUBLIC_TABS.includes(activeTab);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIndustriesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // বাম পাশের Admin Sidebar-এর মেনু (শুধু সফটওয়্যারের ভেতরের কাজের মডিউলগুলো)
  const appNavItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "pos", label: "POS Counter", icon: ShoppingCart },
    { id: "products", label: "Products & Stock", icon: Package },
    { id: "batches", label: "Batches & Expiry", icon: AlertTriangle },
    { id: "purchases", label: "Purchases", icon: Truck },
    { id: "customers", label: "Customers & Due", icon: Users },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "settings", label: "Store Settings", icon: Settings },
    { id: "home", label: "← Back to Website", icon: Home },
  ];

  // Public Marketing পেজের টপ নেভিগেশন লিংক
  const publicTopLinks = [
    { id: "home", label: "Home" },
    { id: "features", label: "Features & Plans" },
    { id: "about", label: "About" },
    { id: "faq", label: "FAQ" },
    { id: "contact", label: "Contact" },
  ];

  const industryItems = [
    {
      label: "Fashion & Boutique",
      mode: "retail",
      tab: "products",
      icon: Shirt,
    },
    {
      label: "Pharmacy",
      mode: "pharmacy",
      tab: "batches",
      icon: Pill,
    },
    {
      label: "Grocery & Superstore",
      mode: "retail",
      tab: "pos",
      icon: ShoppingCart,
    },
    {
      label: "Electronics & Hardware",
      mode: "retail",
      tab: "products",
      icon: Cpu,
    },
  ];

  const handleGoTab = (tabId) => {
    if (onSelectTab) {
      onSelectTab(tabId);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleIndustrySelect = (item) => {
    if (onChangeStoreMode && item.mode) {
      onChangeStoreMode(item.mode);
    }
    if (onSelectTab && item.tab) {
      onSelectTab(item.tab);
    }
    setIndustriesOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: "var(--bg-primary, #070d12)",
        color: "var(--text-primary, #f8fafc)",
      }}
    >
      {/* Top Header Bar (ShopXPOS Inspired) */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/90 bg-[#050b09]/95 text-white backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-full items-center justify-between px-4 sm:px-6">
          {/* Left: Small Logo + Brand Name with Blue 'x' */}
          <button
            type="button"
            onClick={() => handleGoTab("home")}
            className="flex cursor-pointer items-center gap-2 text-left focus:outline-none"
          >
            {siteLogo ? (
              <img
                src={siteLogo}
                alt={siteName}
                className="h-6 w-6 rounded-md border border-sky-400/40 object-cover"
              />
            ) : (
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-sky-400/30 bg-sky-500/15 text-sky-400 shadow-sm">
                <Store className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              {renderBrandNameWithBlueX(siteName)}
            </span>
          </button>

          {/* Center: Navigation & Industries Dropdown */}
          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-300 lg:flex">
            {/* Public Marketing Mode Links vs Software App Mode Links */}
            {isPublicPage ? (
              <>
                <button
                  type="button"
                  onClick={() => handleGoTab("home")}
                  className={`cursor-pointer transition hover:text-emerald-400 ${
                    activeTab === "home" ? "font-semibold text-emerald-400" : ""
                  }`}
                >
                  Home
                </button>

                {/* Industries Dropdown */}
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
                            onClick={() => handleIndustrySelect(item)}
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

                {publicTopLinks
                  .filter((link) => link.id !== "home")
                  .map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleGoTab(link.id)}
                      className={`cursor-pointer transition hover:text-emerald-400 ${
                        activeTab === link.id
                          ? "font-semibold text-emerald-400"
                          : ""
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}
              </>
            ) : (
              <>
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
                            onClick={() => handleIndustrySelect(item)}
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

                <button
                  type="button"
                  onClick={() => handleGoTab("dashboard")}
                  className="cursor-pointer transition hover:text-emerald-400"
                >
                  Dashboard
                </button>

                <button
                  type="button"
                  onClick={() => handleGoTab("pos")}
                  className="cursor-pointer transition hover:text-emerald-400"
                >
                  POS Billing
                </button>

                <button
                  type="button"
                  onClick={() => handleGoTab("products")}
                  className="cursor-pointer transition hover:text-emerald-400"
                >
                  Inventory
                </button>

                <button
                  type="button"
                  onClick={() => handleGoTab("features")}
                  className="cursor-pointer transition hover:text-emerald-400"
                >
                  Pricing
                </button>

                <button
                  type="button"
                  onClick={() => handleGoTab("faq")}
                  className="cursor-pointer transition hover:text-emerald-400"
                >
                  FAQ
                </button>
              </>
            )}
          </nav>

          {/* Right: Mode Selector + Theme Toggle + Action Buttons */}
          <div className="hidden items-center gap-2 md:flex">
            {/* Store Mode Selector শুধু সফটওয়্যারের ভেতরে দেখাবে, Public Marketing পেজে ক্লিন থাকবে */}
            {!isPublicPage && onChangeStoreMode && (
              <select
                value={storeMode}
                onChange={(e) => onChangeStoreMode(e.target.value)}
                aria-label="Store Mode"
                className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 focus:border-emerald-500 focus:outline-none"
              >
                <option value="all">Mode: All</option>
                <option value="retail">Mode: Retail</option>
                <option value="pharmacy">Mode: Pharmacy</option>
              </select>
            )}

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle Theme"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-300" />
                )}
              </button>
            )}

            {onOpenWalkthrough && (
              <button
                type="button"
                onClick={onOpenWalkthrough}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/15 hover:text-white"
              >
                <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
                <span>Guide</span>
              </button>
            )}

            {onOpenAdminDemo && (
              <button
                type="button"
                onClick={onOpenAdminDemo}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
              >
                <Play className="h-3.5 w-3.5 text-emerald-400" />
                <span>{isPublicPage ? "Free Demo" : "Admin Demo"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleGoTab(isPublicPage ? "dashboard" : "pos")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <span>{isPublicPage ? "Launch App" : "Start POS"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 hover:text-white md:hidden"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="space-y-3 border-t border-slate-800 bg-[#070f0d] px-4 py-4 md:hidden">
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
                    onClick={() => handleIndustrySelect(item)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs font-medium text-slate-200 hover:bg-slate-900"
                  >
                    <IconComponent className="h-4 w-4 text-emerald-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {isPublicPage ? (
              <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs font-medium">
                {publicTopLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleGoTab(link.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-left ${
                      activeTab === link.id
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                        : "border-slate-800 bg-slate-900/70 text-slate-200"
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs font-medium">
                {appNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGoTab(item.id)}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-left ${
                      activeTab === item.id
                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                        : "border-slate-800 bg-slate-900/70 text-slate-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-3">
              {!isPublicPage && onChangeStoreMode && (
                <select
                  value={storeMode}
                  onChange={(e) => onChangeStoreMode(e.target.value)}
                  aria-label="Mobile Store Mode"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-semibold text-emerald-300"
                >
                  <option value="all">Mode: All</option>
                  <option value="retail">Mode: Retail</option>
                  <option value="pharmacy">Mode: Pharmacy</option>
                </select>
              )}

              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-400" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-slate-300" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              {onOpenWalkthrough && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenWalkthrough();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-emerald-200"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Guide</span>
                </button>
              )}
              {onOpenAdminDemo && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAdminDemo();
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                >
                  {isPublicPage ? "Free Demo" : "Admin Demo"}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleGoTab("pos")}
                className="flex-1 cursor-pointer rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950"
              >
                Start POS
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Body Wrapper: Left Sidebar (শুধু Software/App Mode-এ দেখাবে) + Main Content */}
      <div className="flex flex-1">
        {!isPublicPage && (
          <aside
            className="hidden w-60 shrink-0 flex-col justify-between border-r p-3 md:flex"
            style={{
              backgroundColor: "var(--bg-sidebar, #081016)",
              borderColor: "var(--border-color, #1e293b)",
            }}
          >
            <div className="space-y-1">
              {appNavItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGoTab(item.id)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                      isActive
                        ? "bg-emerald-500 text-slate-950 shadow-sm"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <IconComponent className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="mt-4 rounded-xl border p-3 text-[11px]"
              style={{
                backgroundColor: "var(--bg-card, #0d161d)",
                borderColor: "var(--border-color, #1e293b)",
              }}
            >
              <p className="font-bold uppercase tracking-wider text-emerald-400">
                ACTIVE BUSINESS MODE
              </p>
              <p className="mt-1 font-semibold text-slate-200">
                {String(storeMode || "ALL").toUpperCase()} Workspace
              </p>
            </div>
          </aside>
        )}

        {/* Main Page Content (Public পেজে ফুল-উইডথ, App পেজে প্যাডিংসহ) */}
        <main className={isPublicPage ? "flex-1 w-full" : "flex-1 p-4 lg:p-6"}>
          {children}
        </main>
      </div>
    </div>
  );
}