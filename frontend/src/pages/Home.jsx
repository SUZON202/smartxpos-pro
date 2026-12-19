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
  Store,
  Users,
  Check,
  MessageCircle,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Truck,
  Wallet,
  GitBranch,
  Quote,
  Play,
  BarChart3,
  UserCheck,
  Printer,
  RotateCcw,
} from "lucide-react";
import heroPosImg from "../assets/hero-pos-staff.webp";

const modeData = {
  all: {
    id: "all",
    pill: "SMART BUSINESS MANAGEMENT",
    tag: "ALL-IN-ONE",
    titlePrefix: "Run Your Business Smarter with",
    brandName: "SmartxPOS Pro",
    subtitle:
      "One unified system for Retail & Pharmacy—handle fast barcode billing, FEFO medicine expiry alerts, stock tracking, and real-time profit calculation without manual errors.",
    bottomBadge: "Dual mode ready · Live stock, expiry & profit tracking",
    previewTitle: "SmartxPOS Pro · Counter Preview",
    kpis: [
      {
        title: "Today's Sales",
        value: "$4,850",
        sub: "+15.4% vs yesterday",
        icon: TrendingUp,
        accent: "text-emerald-400",
      },
      {
        title: "Stock / Expiry",
        value: "4 Alerts",
        sub: "FEFO & low stock",
        icon: ShieldAlert,
        accent: "text-amber-400",
      },
      {
        title: "Recent Bills",
        value: "89 Bills",
        sub: "Instant thermal receipt",
        icon: ScanBarcode,
        accent: "text-teal-300",
      },
    ],
    rows: [
      {
        name: "Smart Barcode & FEFO Billing",
        detail: "Auto batch pick · Net profit calculated per sale",
        badge: "$124.00",
      },
      {
        name: "Daily Net Profit Snapshot",
        detail: "Cost, discount & return adjusted",
        badge: "+$1,132.00",
      },
    ],
  },
  pharmacy: {
    id: "pharmacy",
    pill: "PHARMACY & FEFO READY",
    tag: "PHARMACY",
    titlePrefix: "Smart Medicine & Batch Control with",
    brandName: "SmartxPOS Pro",
    subtitle:
      "Built for pharmacies and medical stores—manage batch numbers, manufacturing & expiry dates, FEFO priority billing, generic names, and strip/box/piece conversions.",
    bottomBadge: "FEFO expiry alerts · Batch stock · Strip/Box/Piece units",
    previewTitle: "SmartxPOS Pro · Pharmacy Counter",
    kpis: [
      {
        title: "Today's Sales",
        value: "$3,120",
        sub: "+12.8% medicine sales",
        icon: Pill,
        accent: "text-emerald-400",
      },
      {
        title: "Expiring Soon",
        value: "3 Batches",
        sub: "FEFO auto-prioritized",
        icon: ShieldAlert,
        accent: "text-rose-400",
      },
      {
        title: "Today's Profit",
        value: "$764",
        sub: "After cost & discount",
        icon: TrendingUp,
        accent: "text-teal-300",
      },
    ],
    rows: [
      {
        name: "Amoxicillin 500mg · Batch #AM-89",
        detail: "FEFO First · Antibiotic · 14 Strips available",
        badge: "Exp: 19 Jan 2027",
      },
      {
        name: "Omeprazole 20mg Capsule · Batch #OM-12",
        detail: "Generic: Omeprazole · Box / Strip / Piece ready",
        badge: "420 pcs",
      },
    ],
  },
  retail: {
    id: "retail",
    pill: "RETAIL, GROCERY & FASHION",
    tag: "RETAIL",
    titlePrefix: "Faster Checkout & Stock Control with",
    brandName: "SmartxPOS Pro",
    subtitle:
      "Built for retail shops, super shops, fashion & electronics—scan barcodes instantly, track size/color variants, wholesale vs. retail pricing, and customer due tracking.",
    bottomBadge: "Barcode billing · Size/Color variants · Customer due & loyalty",
    previewTitle: "SmartxPOS Pro · Retail Counter",
    kpis: [
      {
        title: "Today's Sales",
        value: "$2,480",
        sub: "+18.2% counter speed",
        icon: ShoppingBag,
        accent: "text-emerald-400",
      },
      {
        title: "Low Stock",
        value: "2 Items",
        sub: "Smart reorder ready",
        icon: Layers,
        accent: "text-amber-400",
      },
      {
        title: "Total Due",
        value: "$415",
        sub: "6 customer accounts",
        icon: Users,
        accent: "text-teal-300",
      },
    ],
    rows: [
      {
        name: "Barcode #8901234567890 · Cotton Shirt",
        detail: "Size L · Forest Green · Wholesale & Retail synced",
        badge: "$145.00",
      },
      {
        name: "Smart Reorder Suggestion",
        detail: "Organic Pantry Pack · Suggested buy: 25 units",
        badge: "Reorder Now",
      },
    ],
  },
};

const demoCatalog = [
  {
    id: "p1",
    barcode: "8801",
    name: "Napa Extend 665mg (10 Strips)",
    category: "Pharmacy · Batch #NP-204",
    price: 18,
  },
  {
    id: "p2",
    barcode: "1042",
    name: "Premium Cotton Polo Shirt",
    category: "Retail · Size L / Emerald",
    price: 29,
  },
  {
    id: "p3",
    barcode: "8819",
    name: "Omeprazole 20mg Capsule",
    category: "Pharmacy · FEFO Priority",
    price: 14,
  },
  {
    id: "p4",
    barcode: "2090",
    name: "Organic Olive Oil 500ml",
    category: "Retail · Barcode #2090",
    price: 22,
  },
];

const demoRoleLogins = [
  {
    role: "Admin",
    badge: "Full Access",
    desc: "Dashboard, Profit & Loss, Multi-Branch & Settings",
    targetTab: "dashboard",
    mode: "all",
  },
  {
    role: "Pharmacist",
    badge: "FEFO & Batches",
    desc: "Medicine Batches, Expiry Alerts & Pharmacy POS",
    targetTab: "batches",
    mode: "pharmacy",
  },
  {
    role: "Cashier",
    badge: "Fast Billing",
    desc: "Barcode POS Counter, Discounts & Thermal Receipt",
    targetTab: "pos",
    mode: "retail",
  },
];

const coreModules = [
  {
    icon: ShoppingCart,
    title: "1. Fast POS Billing",
    desc: "Barcode scan, shortcut keys, instant discount, split payment, returns & thermal receipt print.",
  },
  {
    icon: Layers,
    title: "2. Smart Inventory & FEFO",
    desc: "Real-time stock count, low-stock alerts, size/color variants & medicine batch/expiry FEFO control.",
  },
  {
    icon: Truck,
    title: "3. Purchase & Supplier",
    desc: "Create purchase entries, auto-update stock & batches, and track supplier bills & payments.",
  },
  {
    icon: Users,
    title: "4. Customer & Due Ledger",
    desc: "Track customer credit/due balances, collect partial payments & view complete payment history.",
  },
  {
    icon: Wallet,
    title: "5. Accounts, Expenses & P&L",
    desc: "Log daily shop expenses, calculate cost vs. sale margin, and view net profit & loss reports.",
  },
  {
    icon: GitBranch,
    title: "6. Multi-Store & Staff Roles",
    desc: "Manage multiple outlets, switch branches seamlessly & control staff access by role.",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    subtitle: "Small Shop",
    monthlyPrice: 9,
    yearlyPrice: 7,
    popular: false,
    items: [
      "Single Store Setup",
      "Fast POS Billing & Receipt",
      "Product & Stock Management",
      "Daily Sales Report",
      "Customer Due Tracking",
    ],
  },
  {
    name: "Professional",
    subtitle: "Growing Business",
    monthlyPrice: 19,
    yearlyPrice: 15,
    popular: true,
    items: [
      "Everything in Starter",
      "Smart Barcode Billing",
      "Pharmacy Batch & FEFO Expiry Alert",
      "Purchase, Supplier & Expense",
      "Real-Time Profit & Loss Reports",
    ],
  },
  {
    name: "Enterprise",
    subtitle: "Multi-Branch & Scale",
    monthlyPrice: 39,
    yearlyPrice: 31,
    popular: false,
    items: [
      "Everything in Professional",
      "Multi-Branch & Centralized Stock",
      "Staff Activity & Role Permissions",
      "Owner Mobile Summary View",
      "Priority Support & Custom Setup",
    ],
  },
];

const customerReviews = [
  {
    quote:
      "Tracking near-expiry medicine batches used to cause losses every month. FEFO alerts and fast strip/piece billing save us hours daily.",
    author: "Dr. Rashedul Islam",
    role: "Owner, Seba Care Pharmacy",
  },
  {
    quote:
      "Checkout speed doubled during peak hours, and checking daily net profit plus customer dues from my phone is effortless.",
    author: "Tanvir Ahmed",
    role: "Founder, DailyMart Retail",
  },
  {
    quote:
      "Having Retail variants and Pharmacy batch control in one clean interface makes demos and client onboarding super smooth.",
    author: "Nadia Rahman",
    role: "Operations Lead, Urban Basket",
  },
];

export default function Home({
  storeMode = "all",
  onChangeMode,
  onNavigate,
  onOpenAdminDemo,
  onDemoRoleLogin,
  heroImageSrc,
}) {
  const normalized = modeData[storeMode] ? storeMode : "all";
  const [selectedMode, setSelectedMode] = useState(normalized);
  const [industryPreviewTab, setIndustryPreviewTab] = useState(
    normalized === "pharmacy" ? "pharmacy" : "retail"
  );

  // 03 · Live POS Demo States
  const [barcodeQuery, setBarcodeQuery] = useState("");
  const [demoCart, setDemoCart] = useState([
    { ...demoCatalog[0], qty: 2 },
    { ...demoCatalog[1], qty: 1 },
  ]);
  const [demoDiscount, setDemoDiscount] = useState(5);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [lastReceipt, setLastReceipt] = useState(null);
  const [billingCycle, setBillingCycle] = useState("monthly");

  const activeData = modeData[selectedMode] || modeData.all;
  const activeImage = heroImageSrc || heroPosImg;

  const handleModeSwitch = (modeKey) => {
    setSelectedMode(modeKey);
    if (modeKey === "retail" || modeKey === "pharmacy") {
      setIndustryPreviewTab(modeKey);
    }
    if (typeof onChangeMode === "function") {
      onChangeMode(modeKey);
    }
  };

  const goToTab = (tabName) => {
    if (typeof onNavigate === "function") {
      onNavigate(tabName);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleQuickRoleLogin = (roleItem) => {
    if (typeof onChangeMode === "function" && roleItem.mode) {
      onChangeMode(roleItem.mode);
    }
    if (typeof onDemoRoleLogin === "function") {
      onDemoRoleLogin(roleItem.role);
    }
    goToTab(roleItem.targetTab);
  };

  const handleAddDemoItem = (item) => {
    setLastReceipt(null);
    setDemoCart((prev) => {
      const existing = prev.find((row) => row.id === item.id);
      if (existing) {
        return prev.map((row) =>
          row.id === item.id ? { ...row, qty: row.qty + 1 } : row
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const q = barcodeQuery.trim().toLowerCase();
    if (!q) return;

    const matched = demoCatalog.find(
      (item) =>
        item.barcode.toLowerCase() === q ||
        item.name.toLowerCase().includes(q)
    );

    if (matched) {
      handleAddDemoItem(matched);
      setBarcodeQuery("");
    }
  };

  const handleUpdateQty = (id, delta) => {
    setLastReceipt(null);
    setDemoCart((prev) =>
      prev
        .map((row) =>
          row.id === id ? { ...row, qty: Math.max(0, row.qty + delta) } : row
        )
        .filter((row) => row.qty > 0)
    );
  };

  const handleRemoveDemoItem = (id) => {
    setLastReceipt(null);
    setDemoCart((prev) => prev.filter((row) => row.id !== id));
  };

  const handleResetDemoCart = () => {
    setLastReceipt(null);
    setBarcodeQuery("");
    setDemoDiscount(5);
    setPaymentMethod("Cash");
    setDemoCart([
      { ...demoCatalog[0], qty: 2 },
      { ...demoCatalog[1], qty: 1 },
    ]);
  };

  const demoSubtotal = demoCart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const safeDiscount = Math.min(
    Math.max(Number(demoDiscount) || 0, 0),
    demoSubtotal
  );
  const demoTotal = Math.max(demoSubtotal - safeDiscount, 0);

  const handleCompleteDemoSale = () => {
    if (demoCart.length === 0) return;
    setLastReceipt({
      invoiceNo: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
      items: demoCart.map((i) => ({ ...i })),
      itemsCount: demoCart.reduce((acc, i) => acc + i.qty, 0),
      subtotal: demoSubtotal,
      total: demoTotal,
      discount: safeDiscount,
      paymentMethod,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. HERO (Start POS + Free Demo বাটন) */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-[#071812] via-[#081d15] to-[#050d0a] p-6 shadow-2xl sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                {activeData.pill}
              </span>
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold tracking-wider text-emerald-200">
                {activeData.tag}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
              {activeData.titlePrefix}{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200 bg-clip-text text-transparent">
                {activeData.brandName}
              </span>
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              {activeData.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => goToTab("pos")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                <span>Start POS</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("live-pos-demo")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/60 px-5 py-3 text-sm font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-900/50"
              >
                <Play className="h-4 w-4 text-emerald-400" />
                <span>Free Demo</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-950/50 px-3.5 py-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{activeData.bottomBadge}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-emerald-500/25 bg-[#06130f]/95 p-4 shadow-2xl sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-1.5 text-xs font-semibold text-slate-200">
                    {activeData.previewTitle}
                  </span>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-slate-950/90 p-1 text-[11px]">
                  {[
                    { key: "all", label: "All" },
                    { key: "retail", label: "Retail" },
                    { key: "pharmacy", label: "Pharmacy" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleModeSwitch(tab.key)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition ${
                        selectedMode === tab.key
                          ? "bg-emerald-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mt-3.5 overflow-hidden rounded-xl border border-emerald-500/20">
                <img
                  src={activeImage}
                  alt="SmartxPOS Pro Retail and Pharmacy Counter with Staff"
                  className="h-44 w-full object-cover sm:h-48"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06130f]/80 via-transparent to-transparent" />
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {activeData.kpis.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.title}
                      className="rounded-xl border border-emerald-500/15 bg-emerald-950/40 p-3"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{kpi.title}</span>
                        <Icon className={`h-4 w-4 ${kpi.accent}`} />
                      </div>
                      <div className="mt-1 text-lg font-bold text-white">
                        {kpi.value}
                      </div>
                      <div className="mt-0.5 text-[11px] text-emerald-300">
                        {kpi.sub}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 space-y-2">
                {activeData.rows.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      {item.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INDUSTRIES (Retail vs Pharmacy আলাদা প্রিভিউ) */}
      <section id="industries-section" className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              02 · Industries
            </p>
            <h2 className="text-2xl font-bold text-white">
              Retail vs Pharmacy — Dedicated Preview
            </h2>
          </div>

          <div className="inline-flex rounded-xl border border-emerald-500/25 bg-[#06130f] p-1">
            <button
              type="button"
              onClick={() => {
                setIndustryPreviewTab("retail");
                handleModeSwitch("retail");
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                industryPreviewTab === "retail"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>Retail Preview</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIndustryPreviewTab("pharmacy");
                handleModeSwitch("pharmacy");
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                industryPreviewTab === "pharmacy"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Pill className="h-3.5 w-3.5" />
              <span>Pharmacy Preview</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div
            onClick={() => {
              setIndustryPreviewTab("retail");
              handleModeSwitch("retail");
            }}
            className={`cursor-pointer rounded-2xl border p-6 transition ${
              industryPreviewTab === "retail"
                ? "border-emerald-400 bg-gradient-to-br from-emerald-950/60 to-[#081510] shadow-lg shadow-emerald-500/10"
                : "border-emerald-500/20 bg-[#081510]/85 hover:border-emerald-500/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Retail & Superstore Mode
                  </h3>
                  <p className="text-xs text-slate-400">
                    Grocery, Fashion, Electronics & General Store
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                Retail UI
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/15 bg-slate-950/70 p-4 text-xs">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="font-semibold text-slate-200">
                  Linen Overshirt · Barcode #8901234567890
                </span>
                <span className="font-bold text-emerald-400">$34.00</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Size: XL · Color: Forest Green</span>
                <span className="text-emerald-300">Stock: 48 units</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Customer Due Account (#C-108)</span>
                <span className="text-amber-300">Due: $65.00</span>
              </div>
            </div>

            <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Fast barcode scanning & thermal receipt print</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Size, color, wholesale & retail price variants</span>
              </li>
            </ul>
          </div>

          <div
            onClick={() => {
              setIndustryPreviewTab("pharmacy");
              handleModeSwitch("pharmacy");
            }}
            className={`cursor-pointer rounded-2xl border p-6 transition ${
              industryPreviewTab === "pharmacy"
                ? "border-emerald-400 bg-gradient-to-br from-emerald-950/60 to-[#081510] shadow-lg shadow-emerald-500/10"
                : "border-emerald-500/20 bg-[#081510]/85 hover:border-emerald-500/40"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
                  <Pill className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Pharmacy & Medicine Mode
                  </h3>
                  <p className="text-xs text-slate-400">
                    Batch Numbers, Expiry Dates & FEFO Dispensing
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                FEFO Ready
              </span>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/15 bg-slate-950/70 p-4 text-xs">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="font-semibold text-slate-200">
                  Azithromycin 500mg · Batch #AZ-319
                </span>
                <span className="font-bold text-emerald-400">
                  $12.50 / Strip
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Generic: Azithromycin</span>
                <span className="text-amber-300">Exp: 18 Feb 2027</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>1 Box = 5 Strips (50 Tabs)</span>
                <span className="text-emerald-300">FEFO Priority #1</span>
              </div>
            </div>

            <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Automatic First-Expired, First-Out (FEFO) batch pick</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Near-expiry alerts & Box / Strip / Piece selling</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE LIVE POS DEMO + 1-CLICK ROLE LOGIN */}
      <section
        id="live-pos-demo"
        className="rounded-3xl border border-emerald-500/25 bg-[#081510]/95 p-6 shadow-xl sm:p-8"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-emerald-500/15 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              03 · LIVE DEMO
            </p>
            <h2 className="text-2xl font-bold text-white">
              2-Second Live POS Billing & 1-Click Role Demo
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Scan barcode or click items below to generate an instant receipt—or jump straight into the full software by role.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDemoCart}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Cart</span>
            </button>
            <button
              type="button"
              onClick={() => goToTab("pos")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <span>Open Full POS</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 1-Click Demo Role Login Bar */}
        <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-slate-950/75 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <UserCheck className="h-4 w-4" />
            <span>1-Click Instant Demo Login (No Password Needed)</span>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {demoRoleLogins.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleQuickRoleLogin(item)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-950/35 px-4 py-3 text-left transition hover:border-emerald-400 hover:bg-emerald-900/40"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {item.role}
                    </span>
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Mini POS Counter Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {/* Barcode / Search Input */}
            <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <ScanBarcode className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-400" />
                <input
                  type="text"
                  value={barcodeQuery}
                  onChange={(e) => setBarcodeQuery(e.target.value)}
                  placeholder="Type barcode (e.g. 8801, 1042) or item name & press Enter..."
                  className="w-full rounded-xl border border-emerald-500/25 bg-slate-950/90 py-2.5 pr-3 pl-10 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                Scan / Add
              </button>
            </form>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {demoCatalog.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAddDemoItem(item)}
                  className="flex cursor-pointer flex-col justify-between rounded-2xl border border-emerald-500/20 bg-emerald-950/35 p-4 text-left transition hover:border-emerald-400 hover:bg-emerald-950/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-emerald-300">
                        {item.category}
                      </span>
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        #{item.barcode}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-white">
                      {item.name}
                    </h3>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5">
                    <span className="text-base font-extrabold text-emerald-400">
                      ${item.price.toFixed(2)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                      <Plus className="h-3 w-3" /> Quick Add
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Live Cart, Discount, Payment Method & Thermal Receipt */}
          <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-slate-950/85 p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-sm font-bold text-white">
                  Live Demo Cart & Receipt
                </span>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  {demoCart.reduce((sum, i) => sum + i.qty, 0)} Items
                </span>
              </div>

              <div className="mt-3 max-h-48 space-y-2 overflow-y-auto pr-1">
                {demoCart.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">
                    Cart is empty. Click any product on the left or scan barcode.
                  </p>
                ) : (
                  demoCart.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-white">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          ${row.price} × {row.qty} ={" "}
                          <span className="font-semibold text-emerald-300">
                            ${(row.price * row.qty).toFixed(2)}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(row.id, -1)}
                          aria-label="Decrease quantity"
                          className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 p-1 text-slate-200 hover:bg-slate-700"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-bold text-white">
                          {row.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(row.id, 1)}
                          aria-label="Increase quantity"
                          className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 p-1 text-slate-200 hover:bg-slate-700"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveDemoItem(row.id)}
                          aria-label="Remove item"
                          className="ml-1 cursor-pointer rounded-md p-1 text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mt-4 space-y-2.5 border-t border-slate-800 pt-3 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-200">
                  ${demoSubtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-400">
                <span>Discount ($)</span>
                <input
                  type="number"
                  min="0"
                  value={demoDiscount}
                  onChange={(e) => setDemoDiscount(e.target.value)}
                  className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-right text-xs font-semibold text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="flex items-center justify-between text-slate-400">
                <span>Payment</span>
                <div className="flex items-center gap-1">
                  {["Cash", "Card", "Mobile"].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                        paymentMethod === method
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-sm font-extrabold text-white">
                <span>Payable Total</span>
                <span className="text-emerald-400">
                  ${demoTotal.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCompleteDemoSale}
                disabled={demoCart.length === 0}
                className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Printer className="h-4 w-4" />
                <span>Complete Sale & Print Receipt</span>
              </button>

              {lastReceipt && (
                <div className="mt-2.5 rounded-xl border border-emerald-500/35 bg-[#061812] p-3 text-[11px] text-emerald-200">
                  <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1.5">
                    <span className="font-bold text-emerald-300">
                      ✓ RECEIPT #{lastReceipt.invoiceNo}
                    </span>
                    <span className="text-slate-400">{lastReceipt.time}</span>
                  </div>
                  <div className="mt-1.5 space-y-1 text-slate-300">
                    <div className="flex justify-between">
                      <span>Items ({lastReceipt.itemsCount})</span>
                      <span>${lastReceipt.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-amber-300">
                      <span>Discount</span>
                      <span>-${lastReceipt.discount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-300">
                      <span>Paid ({lastReceipt.paymentMethod})</span>
                      <span>${lastReceipt.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. 6 CORE MODULES */}
      <section id="features-section" className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            04 · 6 Core Modules
          </p>
          <h2 className="text-2xl font-bold text-white">
            Complete Business Operations in 6 Modules
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coreModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-5 transition hover:border-emerald-400/50"
              >
                <div className="inline-flex rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {mod.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. REAL DASHBOARD PREVIEW */}
      <section className="rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-[#081812] to-[#06110d] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              05 · Real Dashboard Preview
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Live Sales, Net Profit & Inventory Command Center
            </h2>
          </div>

          <button
            type="button"
            onClick={() => goToTab("dashboard")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/60 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-900/50"
          >
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            <span>Open Full Dashboard</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-emerald-500/15 bg-slate-950/75 p-4">
            <p className="text-xs text-slate-400">Gross Sales Today</p>
            <p className="mt-1 text-2xl font-extrabold text-white">$4,850</p>
            <p className="mt-1 text-[11px] text-emerald-400">
              +15.4% vs yesterday
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/15 bg-slate-950/75 p-4">
            <p className="text-xs text-slate-400">Net Profit (After Cost)</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-400">
              $1,132
            </p>
            <p className="mt-1 text-[11px] text-slate-400">23.3% net margin</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/15 bg-slate-950/75 p-4">
            <p className="text-xs text-slate-400">Low Stock & Expiry</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-400">
              5 Alerts
            </p>
            <p className="mt-1 text-[11px] text-amber-300">
              2 low stock · 3 FEFO batches
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/15 bg-slate-950/75 p-4">
            <p className="text-xs text-slate-400">Customer Due Balance</p>
            <p className="mt-1 text-2xl font-extrabold text-teal-300">$415</p>
            <p className="mt-1 text-[11px] text-slate-400">
              6 active customer ledgers
            </p>
          </div>
        </div>
      </section>

      {/* 6. MONTHLY / YEARLY PRICING TOGGLE */}
      <section id="pricing-section" className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              06 · Pricing Plans
            </p>
            <h2 className="text-2xl font-bold text-white">
              Simple & Transparent Pricing
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-[#06130f] p-1">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                billingCycle === "monthly"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Monthly
            </button>

            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                billingCycle === "yearly"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <span>Yearly</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  billingCycle === "yearly"
                    ? "bg-slate-950 text-emerald-300"
                    : "bg-emerald-500/15 text-emerald-300"
                }`}
              >
                Save 20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {pricingPlans.map((plan) => {
            const activePrice =
              billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.name}
                className={`rounded-2xl border p-6 ${
                  plan.popular
                    ? "border-emerald-400 bg-gradient-to-b from-emerald-950/70 to-[#071510]"
                    : "border-emerald-500/20 bg-[#081510]/85"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    <p className="text-xs text-slate-400">{plan.subtitle}</p>
                  </div>
                  {plan.popular && (
                    <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-white">
                    ${activePrice}
                  </span>
                  <span className="text-xs text-slate-400">
                    / month (
                    {billingCycle === "yearly"
                      ? "billed yearly"
                      : "billed monthly"}
                    )
                  </span>
                </div>

                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => goToTab("pos")}
                  className={`mt-6 w-full cursor-pointer rounded-xl py-2.5 text-xs font-semibold transition ${
                    plan.popular
                      ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                      : "border border-emerald-500/30 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/50"
                  }`}
                >
                  Start Free Demo
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS & TRUST */}
      <section className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            07 · Customer Reviews & Trust
          </p>
          <h2 className="text-2xl font-bold text-white">
            Trusted by Retail & Pharmacy Counters
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {customerReviews.map((item) => (
            <div
              key={item.author}
              className="flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-5"
            >
              <div>
                <Quote className="h-5 w-5 text-emerald-400/70" />
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  “{item.quote}”
                </p>
              </div>
              <div className="mt-4 border-t border-white/5 pt-3">
                <p className="text-xs font-bold text-white">{item.author}</p>
                <p className="text-[11px] text-emerald-300">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="rounded-3xl border border-emerald-400/30 bg-gradient-to-r from-emerald-950/90 via-[#082017] to-emerald-950/90 p-7 text-center shadow-2xl sm:p-10">
        <span className="inline-block rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          08 · Get Started Today
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
          Ready to Upgrade Your Retail or Pharmacy Billing?
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
          Test the live POS counter, batch expiry tracking, and profit reports
          immediately—or reach out for custom setup and walkthrough support.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => goToTab("pos")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 sm:text-sm"
          >
            <span>Start POS Now</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => goToTab("contact")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/35 bg-slate-950/70 px-5 py-3 text-xs font-semibold text-emerald-200 transition hover:bg-slate-900 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            <span>Talk to Support</span>
          </button>
        </div>
      </section>
    </div>
  );
}