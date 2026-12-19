import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Layers,
  CheckCircle2,
  Store,
  Pill,
  Receipt,
} from 'lucide-react';

export default function About({
  onNavigate,
  storeMode = 'all',
  siteName = 'SmartxPOS Pro',
}) {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <section
        className="space-y-5 rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div
          className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              About {siteName} · {String(storeMode || 'ALL').toUpperCase()} Mode
            </span>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Why {siteName} Works for Retail &amp; Pharmacy
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('pos')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <span>Open POS Counter</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate && onNavigate('home')}
              className="cursor-pointer rounded-xl border px-4 py-2 text-xs font-semibold transition hover:bg-white/5"
              style={{ borderColor: 'var(--border-color)' }}
            >
              Back to Home
            </button>
          </div>
        </div>

        <p
          className="text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--text-secondary)' }}
        >
          {siteName} is an all-in-one point-of-sale and inventory management platform
          built to replace manual register books and spreadsheet errors. Whether you
          manage a retail store, grocery mart, boutique, or medical pharmacy, every
          sale updates your stock levels, batch expiry logs, customer credit balances,
          and profit reports in real time.
        </p>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div
            className="space-y-2 rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Zap className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold">Instant Counter Checkout</h2>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Scan barcodes or search items quickly, apply discounts, record cash, card,
              or due payments, and print clean thermal/A4 receipts immediately.
            </p>
          </div>

          <div
            className="space-y-2 rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold">Batch &amp; Expiry Visibility</h2>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Monitor medicine batch numbers, get 30-day advance expiry alerts, and
              receive low-stock reorder warnings before fast-moving items run out.
            </p>
          </div>

          <div
            className="space-y-2 rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <Layers className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold">Dual Business Mode</h2>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Switch seamlessly between All, Retail, and Pharmacy workspaces from the top
              bar while keeping all products, sales, and settings synchronized.
            </p>
          </div>
        </div>
      </section>

      {/* Industry Breakdown */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className="space-y-3 rounded-2xl border p-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Store className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold">Retail, Grocery &amp; Fashion</h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Built for high-volume daily counter operations
              </p>
            </div>
          </div>

          <ul
            className="space-y-2 pt-2 text-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>SKU, barcode, and variant-aware product catalog</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Customer due ledger and partial payment tracking</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Supplier purchase stock-in with cost price updates</span>
            </li>
          </ul>
        </div>

        <div
          className="space-y-3 rounded-2xl border p-6"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <Pill className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold">Pharmacy &amp; Medical Stores</h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Precision batch tracking and expiry risk protection
              </p>
            </div>
          </div>

          <ul
            className="space-y-2 pt-2 text-xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
              <span>Dedicated Batches &amp; Expiry dashboard with status filters</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
              <span>Fast medicine search by generic/brand name, SKU, or batch</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
              <span>Automated daily revenue, margin, and net profit calculation</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Workflow Strip */}
      <section
        className="flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Receipt className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold">Ready to test the counter workflow?</h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Add products to the cart, complete a bill, and inspect real-time stock updates.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate && onNavigate('dashboard')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <span>View Live Dashboard</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}