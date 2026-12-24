import {
  DollarSign,
  PackageCheck,
  AlertTriangle,
  Receipt,
  ArrowUpRight,
} from 'lucide-react';
import AIBusinessInsights from '../components/AIBusinessInsights';
import MultiBranchSync from '../components/MultiBranchSync';

const formatUSD = (val) => {
  const num = Number(val);
  return `$${(Number.isFinite(num) ? num : 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function Dashboard({
  products = [],
  sales = [],
  batches = [],
  storeMode = 'all',
  onNavigate,
}) {
  const filteredProducts =
    storeMode === 'all'
      ? products
      : products.filter(
          (p) => (p.mode || p.category || '').toLowerCase() === storeMode
        );

  const filteredSales =
    storeMode === 'all'
      ? sales
      : sales.filter((s) => (s.mode || 'all').toLowerCase() === storeMode);

  const totalRevenue = filteredSales.reduce(
    (sum, s) => sum + (Number(s.grandTotal ?? s.total) || 0),
    0
  );
  const totalDue = filteredSales.reduce(
    (sum, s) => sum + (Number(s.due ?? s.dueAmount) || 0),
    0
  );
  const lowStockItems = filteredProducts.filter(
    (p) => (p.stock ?? p.stockQty ?? 0) <= (p.reorderLevel ?? p.lowStockAlert ?? 10)
  );
  const inventoryValue = filteredProducts.reduce(
    (sum, p) =>
      sum +
      (Number(p.costPrice) || 0) * (Number(p.stock ?? p.stockQty) || 0),
    0
  );

  const stats = [
    {
      title: "Today's Sales",
      value: formatUSD(totalRevenue),
      sub: `${filteredSales.length} invoices recorded`,
      icon: DollarSign,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      title: 'Inventory Valuation',
      value: formatUSD(inventoryValue),
      sub: `${filteredProducts.length} active SKUs · ${batches.length} batches`,
      icon: PackageCheck,
      color: 'text-sky-400',
      bg: 'bg-sky-500/10 border-sky-500/20',
    },
    {
      title: 'Low Stock Alerts',
      value: lowStockItems.length,
      sub: 'Items at or below reorder level',
      icon: AlertTriangle,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      title: 'Pending Customer Due',
      value: formatUSD(totalDue),
      sub: 'Receivable credit balance',
      icon: Receipt,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/20',
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-5 rounded-xl border backdrop-blur-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.title}
                  </p>
                  <h3 className="text-2xl font-bold mt-2">{item.value}</h3>
                  <p
                    className="text-xs mt-1"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.sub}
                  </p>
                </div>
                <div className={`p-2.5 rounded-lg border ${item.bg}`}>
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Business Insights Copilot */}
      <AIBusinessInsights
        products={products}
        sales={sales}
        storeMode={storeMode}
        onNavigate={onNavigate}
      />

      {/* Main Grid: Recent Sales & Low Stock Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices */}
        <div
          className="lg:col-span-2 rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div
            className="px-5 py-4 border-b flex items-center justify-between"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div>
              <h3 className="font-semibold text-sm">Recent POS Transactions</h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Latest counter sales & payment statuses
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('pos')}
              className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
            >
              Open POS <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className="text-xs uppercase border-b"
                style={{
                  color: 'var(--text-secondary)',
                  borderColor: 'var(--border-color)',
                }}
              >
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Mode</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredSales.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      No POS transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale, idx) => {
                    const invNo =
                      sale.invoiceNo || sale.invoiceNumber || `INV-${idx + 1}`;
                    const rowKey = sale._id || sale.id || `${invNo}-${idx}`;
                    const cusName =
                      sale.customer || sale.customerName || 'Walk-in Customer';
                    const saleAmt = Number(sale.grandTotal ?? sale.total) || 0;

                    return (
                      <tr key={rowKey} className="hover:bg-white/5">
                        <td className="px-5 py-3.5 font-medium text-emerald-400">
                          {invNo}
                        </td>
                        <td className="px-5 py-3.5">{cusName}</td>
                        <td className="px-5 py-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[11px] uppercase font-medium bg-white/10">
                            {sale.mode || 'pos'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-emerald-300">
                          {formatUSD(saleAmt)}
                        </td>
                        <td
                          className="px-5 py-3.5 text-xs"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {sale.paymentMethod || 'Cash'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock & Pharmacy Expiry Watchlist */}
        <div
          className="rounded-xl border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Stock & Expiry Watchlist</h3>
              <span className="px-2 py-0.5 text-xs rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                {lowStockItems.length} Alerts
              </span>
            </div>

            <div className="space-y-3">
              {lowStockItems.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  All items are well stocked right now.
                </p>
              ) : (
                lowStockItems.map((item, idx) => {
                  const itemKey =
                    item._id || item.id || item.sku || `low-${idx}`;
                  const itemStock = item.stock ?? item.stockQty ?? 0;

                  return (
                    <div
                      key={itemKey}
                      className="p-3 rounded-lg border flex items-center justify-between"
                      style={{ borderColor: 'var(--border-color)' }}
                    >
                      <div>
                        <p className="text-sm font-medium">{item.name}</p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Batch: {item.batchNumber || item.batch || 'N/A'} • Exp:{' '}
                          {item.expiryDate || item.expiry || 'N/A'}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-rose-500/15 text-rose-400">
                        {itemStock} {item.unit || 'pcs'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.('products')}
            className="mt-5 w-full cursor-pointer py-2 rounded-lg border text-xs font-semibold hover:border-emerald-500/50 transition"
            style={{ borderColor: 'var(--border-color)' }}
          >
            Manage All Inventory
          </button>
        </div>
      </div>

      {/* Multi-Branch, Staff Activity & Offline Sync */}
      <MultiBranchSync products={products} sales={sales} />
    </div>
  );
}