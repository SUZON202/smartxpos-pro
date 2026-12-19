import { useEffect, useMemo, useState } from 'react';
import {
  Truck,
  Users,
  BarChart3,
  Settings,
  Plus,
  CheckCircle2,
  Receipt,
  Trash2,
  Award,
  TrendingUp,
  TrendingDown,
  Download,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';

const SETTINGS_STORAGE_KEY = 'smartpos_store_settings_v1';
const EXPENSES_STORAGE_KEY = 'smartpos_store_expenses_v1';

const toSafeNumber = (val, fallback = 0) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
};

const formatUSD = (num) => {
  const safe = toSafeNumber(num, 0);
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function OperationsHub({
  activeTab,
  products = [],
  sales = [],
  storeMode = 'all',
  onReceivePurchase,
}) {
  // Purchase order state
  const [supplier, setSupplier] = useState('MedCore Pharma');
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id || ''
  );
  const [purchaseQty, setPurchaseQty] = useState(20);
  const [purchaseCost, setPurchaseCost] = useState(
    products[0]?.costPrice || 20
  );
  const [purchases, setPurchases] = useState([
    {
      poNo: 'PO-2026-019',
      supplier: 'MedCore Pharma',
      item: 'Napa Extra 500mg/65mg',
      qty: 50,
      unitCost: 22,
      total: 1100,
      status: 'Received',
    },
    {
      poNo: 'PO-2026-018',
      supplier: 'Global Retail Supply',
      item: 'Pran Chinigura Rice 1kg',
      qty: 30,
      unitCost: 125,
      total: 3750,
      status: 'Received',
    },
  ]);

  // Expenses state (persisted in localStorage)
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem(EXPENSES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      {
        id: 'exp-1',
        title: 'Counter Electricity & Internet',
        category: 'Utilities',
        amount: 85,
        date: '2026-12-14',
      },
      {
        id: 'exp-2',
        title: 'Thermal Roll & Carry Bags',
        category: 'Packaging',
        amount: 45,
        date: '2026-12-14',
      },
    ];
  });

  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Utilities');
  const [expenseAmount, setExpenseAmount] = useState('');

  // Store settings state (persisted in localStorage)
  const [storeSettings, setStoreSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {
      storeName: 'SmartxPOS Pro — Retail & Pharmacy',
      phone: '+1 (415) 890-2314',
      address: '450 Market Street, Suite 300, San Francisco, CA',
      currency: 'USD ($)',
      expiryAlertDays: 30,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // ignore storage errors
    }
  }, [expenses]);

  useEffect(() => {
    if (!selectedProductId && products.length > 0) {
      setSelectedProductId(products[0].id);
      setPurchaseCost(products[0].costPrice || 0);
    }
  }, [products, selectedProductId]);

  const handleCreatePurchase = (e) => {
    e.preventDefault();
    const target = products.find((p) => p.id === selectedProductId);
    if (!target) {
      toast.error('Please select a valid product.');
      return;
    }

    const qtyNum = Math.max(1, Number(purchaseQty) || 1);
    const costNum = Math.max(0, Number(purchaseCost) || target.costPrice || 0);
    const newPO = {
      poNo: `PO-${new Date().getFullYear()}-${String(
        Math.floor(100 + Math.random() * 900)
      )}`,
      supplier: supplier.trim() || 'General Distributor',
      item: target.name,
      qty: qtyNum,
      unitCost: costNum,
      total: qtyNum * costNum,
      status: 'Received',
    };

    setPurchases((prev) => [newPO, ...prev]);
    if (typeof onReceivePurchase === 'function') {
      onReceivePurchase(target.id, qtyNum, costNum);
    }
    toast.success(`Stock increased by ${qtyNum} ${target.unit} via ${newPO.poNo}`);
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const cleanTitle = expenseTitle.trim();
    const amt = toSafeNumber(expenseAmount, 0);
    if (!cleanTitle || amt <= 0) {
      toast.error('Please enter a valid expense title and amount.');
      return;
    }

    const entry = {
      id: `exp-${Date.now()}`,
      title: cleanTitle,
      category: expenseCategory,
      amount: amt,
      date: new Date().toISOString().slice(0, 10),
    };

    setExpenses((prev) => [entry, ...prev]);
    setExpenseTitle('');
    setExpenseAmount('');
    toast.success(`Expense "${cleanTitle}" (${formatUSD(amt)}) added.`);
  };

  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
    toast.success('Expense entry removed.');
  };

  const handleExportStoreJSON = () => {
    try {
      const backupPayload = {
        app: 'SmartxPOS Pro',
        exportedAt: new Date().toISOString(),
        storeSettings,
        expenses,
        sharedState: JSON.parse(
          localStorage.getItem('smartxpos_pro_shared_state_v1') || 'null'
        ),
        productsBackup: JSON.parse(
          localStorage.getItem('smartpos_products_v1') || 'null'
        ),
        salesBackup: JSON.parse(
          localStorage.getItem('smartpos_sales_v1') || 'null'
        ),
        batchesBackup: JSON.parse(
          localStorage.getItem('smartpos_batches_v1') || 'null'
        ),
        customersBackup: JSON.parse(
          localStorage.getItem('smartpos_customers_v1') || 'null'
        ),
      };

      const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `smartxpos-pro-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Store backup exported as JSON!');
    } catch {
      toast.error('Failed to export JSON backup.');
    }
  };

  const handleRestoreStoreJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result || '{}'));
        if (parsed.storeSettings) {
          setStoreSettings(parsed.storeSettings);
          localStorage.setItem(
            SETTINGS_STORAGE_KEY,
            JSON.stringify(parsed.storeSettings)
          );
        }
        if (Array.isArray(parsed.expenses)) {
          setExpenses(parsed.expenses);
          localStorage.setItem(
            EXPENSES_STORAGE_KEY,
            JSON.stringify(parsed.expenses)
          );
        }
        if (parsed.sharedState) {
          localStorage.setItem(
            'smartxpos_pro_shared_state_v1',
            JSON.stringify(parsed.sharedState)
          );
        }
        if (Array.isArray(parsed.productsBackup)) {
          localStorage.setItem(
            'smartpos_products_v1',
            JSON.stringify(parsed.productsBackup)
          );
        }
        if (Array.isArray(parsed.salesBackup)) {
          localStorage.setItem(
            'smartpos_sales_v1',
            JSON.stringify(parsed.salesBackup)
          );
        }
        if (Array.isArray(parsed.batchesBackup)) {
          localStorage.setItem(
            'smartpos_batches_v1',
            JSON.stringify(parsed.batchesBackup)
          );
        }
        if (Array.isArray(parsed.customersBackup)) {
          localStorage.setItem(
            'smartpos_customers_v1',
            JSON.stringify(parsed.customersBackup)
          );
        }
        toast.success('Backup restored! Refreshing live data...');
        window.location.reload();
      } catch {
        toast.error('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Normalize each sale safely so undefined fields never produce NaN
  const normalizedSales = sales.map((s) => {
    const total = toSafeNumber(s.grandTotal ?? s.total, 0);
    const discount = toSafeNumber(s.discount, 0);
    const isDue = s.paymentMethod === 'Due / Credit' || toSafeNumber(s.due, 0) > 0;
    const due =
      s.due !== undefined
        ? toSafeNumber(s.due, 0)
        : s.paymentMethod === 'Due / Credit'
        ? total
        : 0;
    const paid =
      s.paid !== undefined
        ? toSafeNumber(s.paid, 0)
        : Math.max(0, total - due);

    const inferredMode =
      s.mode ||
      (Array.isArray(s.items) && s.items.length > 0
        ? s.items.every((i) => i.category === 'Pharmacy')
          ? 'pharmacy'
          : s.items.every((i) => i.category === 'Retail')
          ? 'retail'
          : 'all'
        : 'all');

    return {
      ...s,
      invoiceNo: s.invoiceNo || s.invoiceNumber || s.id || 'INV-000',
      customer: s.customer || s.customerName || 'Walk-in Customer',
      total,
      discount,
      paid,
      due,
      isDue,
      mode: inferredMode,
    };
  });

  // Customers & Due derived from sales
  const dueOrders = normalizedSales.filter((s) => s.due > 0);
  const totalDue = dueOrders.reduce((sum, s) => sum + s.due, 0);

  // Reports calculations
  const filteredSales =
    storeMode === 'all'
      ? normalizedSales
      : normalizedSales.filter((s) => s.mode === storeMode || s.mode === 'all');

  const grossSales = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const totalDiscounts = filteredSales.reduce(
    (sum, s) => sum + s.discount,
    0
  );
  const netCollected = filteredSales.reduce((sum, s) => sum + s.paid, 0);

  // Net Profit & Loss (P&L) + Best Selling Products analytics
  const analyticsData = useMemo(() => {
    const productCostMap = new Map();
    products.forEach((p) => {
      if (p?.id) productCostMap.set(p.id, toSafeNumber(p.costPrice, 0));
      if (p?.name) productCostMap.set(p.name, toSafeNumber(p.costPrice, 0));
    });

    let cogs = 0;
    const bestMap = new Map();

    filteredSales.forEach((sale) => {
      if (Array.isArray(sale.items) && sale.items.length > 0) {
        sale.items.forEach((item) => {
          const qty = Math.max(1, toSafeNumber(item.qty ?? item.quantity, 1));
          const price = toSafeNumber(item.sellPrice ?? item.price, 0);
          const unitCost =
            item.costPrice !== undefined
              ? toSafeNumber(item.costPrice, 0)
              : productCostMap.get(item.id) ?? productCostMap.get(item.name) ?? price * 0.65;

          const lineRevenue = price * qty;
          const lineCost = unitCost * qty;
          cogs += lineCost;

          const key = item.name || item.id || 'Item';
          const prev = bestMap.get(key) || {
            name: key,
            category: item.category || 'General',
            unitsSold: 0,
            revenue: 0,
            profit: 0,
          };
          prev.unitsSold += qty;
          prev.revenue += lineRevenue;
          prev.profit += lineRevenue - lineCost;
          bestMap.set(key, prev);
        });
      } else {
        // Fallback estimate if sales rows have no detailed items array
        cogs += sale.total * 0.65;
      }
    });

    // Fallback best-selling items if no sales items recorded yet
    let bestSelling = Array.from(bestMap.values()).sort(
      (a, b) => b.unitsSold - a.unitsSold
    );

    if (bestSelling.length === 0 && products.length > 0) {
      bestSelling = products.slice(0, 5).map((p, idx) => {
        const sold = Math.max(4, 28 - idx * 5);
        const rev = sold * toSafeNumber(p.sellPrice, 0);
        const prf = (toSafeNumber(p.sellPrice, 0) - toSafeNumber(p.costPrice, 0)) * sold;
        return {
          name: p.name,
          category: p.category || 'Catalog',
          unitsSold: sold,
          revenue: rev,
          profit: prf,
        };
      });
    }

    const totalExpenses = expenses.reduce(
      (sum, exp) => sum + toSafeNumber(exp.amount, 0),
      0
    );

    const grossProfit = grossSales > 0 ? grossSales - cogs : 0;
    const netProfitOrLoss = grossProfit - totalExpenses;
    const netMarginPct =
      grossSales > 0 ? ((netProfitOrLoss / grossSales) * 100).toFixed(1) : '0.0';

    return {
      cogs,
      grossProfit,
      totalExpenses,
      netProfitOrLoss,
      netMarginPct,
      bestSelling: bestSelling.slice(0, 5),
    };
  }, [filteredSales, products, expenses, grossSales]);

  if (activeTab === 'purchases') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* New Purchase Stock-In Form */}
        <div
          className="lg:col-span-5 rounded-xl border p-5 h-fit"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Truck className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-sm">Receive Stock / Purchase</h3>
          </div>

          <form onSubmit={handleCreatePurchase} className="space-y-3 text-xs">
            <div>
              <label htmlFor="po-supplier" className="block mb-1">
                Supplier / Distributor
              </label>
              <input
                id="po-supplier"
                name="supplier"
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-color)' }}
              />
            </div>

            <div>
              <label htmlFor="po-product" className="block mb-1">
                Select Product
              </label>
              <select
                id="po-product"
                name="productId"
                value={selectedProductId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedProductId(id);
                  const found = products.find((p) => p.id === id);
                  if (found) setPurchaseCost(found.costPrice);
                }}
                className="w-full px-3 py-2 rounded-lg border bg-slate-900"
                style={{ borderColor: 'var(--border-color)' }}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.stock} {p.unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="po-qty" className="block mb-1">
                  Quantity In
                </label>
                <input
                  id="po-qty"
                  name="purchaseQty"
                  type="number"
                  min="1"
                  value={purchaseQty}
                  onChange={(e) => setPurchaseQty(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-transparent"
                  style={{ borderColor: 'var(--border-color)' }}
                />
              </div>
              <div>
                <label htmlFor="po-cost" className="block mb-1">
                  Unit Cost ($)
                </label>
                <input
                  id="po-cost"
                  name="purchaseCost"
                  type="number"
                  step="0.01"
                  min="0"
                  value={purchaseCost}
                  onChange={(e) => setPurchaseCost(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border bg-transparent"
                  style={{ borderColor: 'var(--border-color)' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 rounded-xl font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Receive & Update Stock
            </button>
          </form>
        </div>

        {/* Purchase Orders History */}
        <div
          className="lg:col-span-7 rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div
            className="px-5 py-4 border-b"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <h3 className="font-semibold text-sm">Recent Purchase Orders</h3>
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
                  <th className="px-5 py-3">PO No</th>
                  <th className="px-5 py-3">Supplier & Item</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {purchases.map((po) => (
                  <tr key={po.poNo} className="hover:bg-white/5">
                    <td className="px-5 py-3.5 font-mono text-xs text-emerald-400">
                      {po.poNo}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-xs">{po.item}</p>
                      <p
                        className="text-[11px]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {po.supplier}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      +{po.qty}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold">
                      {formatUSD(po.total)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> {po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'customers') {
    return (
      <div className="space-y-5">
        <div
          className="p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-rose-500/15 text-rose-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">
                Customer Credit & Due Ledger
              </h3>
              <p
                className="text-xs"
                style={{ color: 'var(--text-secondary)' }}
              >
                Track unpaid balances from POS credit invoices
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs uppercase text-rose-400">Total Due Balance</p>
            <p className="text-2xl font-bold text-rose-400">
              {formatUSD(totalDue)}
            </p>
          </div>
        </div>

        <div
          className="rounded-xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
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
                  <th className="px-5 py-3.5">Invoice</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Bill Total</th>
                  <th className="px-5 py-3.5">Paid</th>
                  <th className="px-5 py-3.5">Due Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {dueOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-5 py-8 text-center text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      No pending customer due balances.
                    </td>
                  </tr>
                ) : (
                  dueOrders.map((ord) => (
                    <tr key={ord.invoiceNo} className="hover:bg-white/5">
                      <td className="px-5 py-3.5 font-mono text-xs text-emerald-400">
                        {ord.invoiceNo}
                      </td>
                      <td className="px-5 py-3.5 font-medium">{ord.customer}</td>
                      <td className="px-5 py-3.5">{formatUSD(ord.total)}</td>
                      <td className="px-5 py-3.5 text-emerald-400">
                        {formatUSD(ord.paid)}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-rose-400">
                        {formatUSD(ord.due)}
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

  if (activeTab === 'reports') {
    const isNetPositive = analyticsData.netProfitOrLoss >= 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">
              Sales, Expenses & Net P&L Analytics ({storeMode.toUpperCase()})
            </h3>
          </div>
          <span className="text-xs text-emerald-300">
            Net Margin: {analyticsData.netMarginPct}%
          </span>
        </div>

        {/* Top Sales & Collection Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            className="p-5 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
            }}
          >
            <p
              className="text-xs uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Gross Sales
            </p>
            <p className="text-2xl font-bold mt-1 text-emerald-400">
              {formatUSD(grossSales)}
            </p>
          </div>
          <div
            className="p-5 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
            }}
          >
            <p
              className="text-xs uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Cash / Digital Collected
            </p>
            <p className="text-2xl font-bold mt-1">
              {formatUSD(netCollected)}
            </p>
          </div>
          <div
            className="p-5 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
            }}
          >
            <p
              className="text-xs uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Total Discounts Given
            </p>
            <p className="text-2xl font-bold mt-1 text-amber-400">
              {formatUSD(totalDiscounts)}
            </p>
          </div>
        </div>

        {/* Net Profit & Loss (P&L) Breakdown Card */}
        <div
          className="rounded-xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div>
              <h4 className="font-bold text-sm text-white">
                Net Profit & Loss (P&L) Statement
              </h4>
              <p
                className="text-xs"
                style={{ color: 'var(--text-secondary)' }}
              >
                Gross Margin minus operating expenses = true net profit or loss
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                isNetPositive
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
              }`}
            >
              {isNetPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>{isNetPositive ? 'NET PROFIT' : 'NET LOSS'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
              <p className="text-slate-400">Gross Margin (Est.)</p>
              <p className="mt-1 text-lg font-extrabold text-teal-300">
                {formatUSD(analyticsData.grossProfit)}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
              <p className="text-slate-400">Total Shop Expenses</p>
              <p className="mt-1 text-lg font-extrabold text-amber-300">
                -{formatUSD(analyticsData.totalExpenses)}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
              <p className="text-slate-400">Discounts Impact</p>
              <p className="mt-1 text-lg font-extrabold text-slate-200">
                {formatUSD(totalDiscounts)}
              </p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                isNetPositive
                  ? 'border-emerald-500/30 bg-emerald-950/30'
                  : 'border-rose-500/30 bg-rose-950/30'
              }`}
            >
              <p className="text-slate-300 font-semibold">
                True Net Profit / Loss
              </p>
              <p
                className={`mt-1 text-xl font-extrabold ${
                  isNetPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isNetPositive
                  ? formatUSD(analyticsData.netProfitOrLoss)
                  : `-${formatUSD(Math.abs(analyticsData.netProfitOrLoss))}`}
              </p>
            </div>
          </div>
        </div>

        {/* Expenses Tracker + Best Selling Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Expenses Tracker */}
          <div
            className="lg:col-span-6 rounded-xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-sm">Expenses Tracker</h4>
              </div>
              <span className="text-xs font-bold text-amber-300">
                Total: {formatUSD(analyticsData.totalExpenses)}
              </span>
            </div>

            <form
              onSubmit={handleAddExpense}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
            >
              <input
                type="text"
                value={expenseTitle}
                onChange={(e) => setExpenseTitle(e.target.value)}
                placeholder="Expense note (e.g. Shop Rent)"
                className="sm:col-span-5 px-3 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-color)' }}
              />
              <select
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                className="sm:col-span-3 px-2.5 py-2 rounded-lg border bg-slate-900"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <option value="Utilities">Utilities</option>
                <option value="Rent">Rent</option>
                <option value="Staff">Staff</option>
                <option value="Packaging">Packaging</option>
                <option value="Transport">Transport</option>
              </select>
              <input
                type="number"
                step="0.01"
                min="0"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="0.00"
                className="sm:col-span-2 px-2.5 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-color)' }}
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2 px-3 rounded-lg font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>

            <div className="max-h-56 overflow-y-auto divide-y divide-white/5 text-xs">
              {expenses.length === 0 ? (
                <p className="py-6 text-center text-slate-400">
                  No expenses logged yet.
                </p>
              ) : (
                expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-white">{exp.title}</p>
                      <p className="text-[11px] text-slate-400">
                        {exp.category} · {exp.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-amber-300">
                        -{formatUSD(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp.id)}
                        title="Delete Expense"
                        className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Best Selling Products */}
          <div
            className="lg:col-span-6 rounded-xl border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-sm">Best Selling Products</h4>
              </div>
              <span className="text-[11px] text-slate-400">Top Performers</span>
            </div>

            <div className="divide-y divide-white/5 text-xs">
              {analyticsData.bestSelling.length === 0 ? (
                <p className="py-6 text-center text-slate-400">
                  Complete POS sales to see top-selling items.
                </p>
              ) : (
                analyticsData.bestSelling.map((prod, index) => (
                  <div
                    key={prod.name}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-emerald-500/15 text-emerald-300 font-bold flex items-center justify-center text-[11px]">
                        #{index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {prod.category} · Sold: {prod.unitsSold} units
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-emerald-400">
                        {formatUSD(prod.revenue)}
                      </p>
                      <p className="text-[11px] text-teal-300">
                        +{formatUSD(prod.profit)} profit
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Store settings tab
  return (
    <div className="space-y-6 max-w-2xl">
      <div
        className="rounded-xl border p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div
          className="flex items-center gap-2 pb-3 border-b"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <Settings className="w-4 h-4 text-emerald-400" />
          <h3 className="font-semibold text-sm">Store & Receipt Configuration</h3>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            try {
              localStorage.setItem(
                SETTINGS_STORAGE_KEY,
                JSON.stringify(storeSettings)
              );
            } catch {
              // ignore storage errors
            }
            toast.success('Store settings saved!');
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label htmlFor="settings-store-name" className="block mb-1">
              Business / Store Name
            </label>
            <input
              id="settings-store-name"
              name="storeName"
              type="text"
              value={storeSettings.storeName}
              onChange={(e) =>
                setStoreSettings({ ...storeSettings, storeName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border bg-transparent"
              style={{ borderColor: 'var(--border-color)' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="settings-phone" className="block mb-1">
                Contact Phone
              </label>
              <input
                id="settings-phone"
                name="phone"
                type="text"
                value={storeSettings.phone}
                onChange={(e) =>
                  setStoreSettings({ ...storeSettings, phone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-color)' }}
              />
            </div>
            <div>
              <label htmlFor="settings-expiry-days" className="block mb-1">
                Expiry Alert Threshold (Days)
              </label>
              <input
                id="settings-expiry-days"
                name="expiryAlertDays"
                type="number"
                min="1"
                value={storeSettings.expiryAlertDays}
                onChange={(e) =>
                  setStoreSettings({
                    ...storeSettings,
                    expiryAlertDays: Number(e.target.value) || 30,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-color)' }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="settings-address" className="block mb-1">
              Store Address (Printed on Receipts)
            </label>
            <input
              id="settings-address"
              name="address"
              type="text"
              value={storeSettings.address}
              onChange={(e) =>
                setStoreSettings({ ...storeSettings, address: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border bg-transparent"
              style={{ borderColor: 'var(--border-color)' }}
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer"
          >
            Save Settings
          </button>
        </form>
      </div>

      {/* Backup & Restore JSON Card */}
      <div
        className="rounded-xl border p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div>
          <h4 className="font-bold text-sm text-white">
            Backup & Restore (JSON)
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Export a full local backup file or restore previously saved JSON data
            in 1 click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportStoreJSON}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Backup JSON</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-slate-200 border border-slate-700 hover:border-emerald-400 cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Restore Backup JSON</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreStoreJSON}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}