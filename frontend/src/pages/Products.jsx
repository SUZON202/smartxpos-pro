import React, { useEffect, useMemo, useState } from "react";
import {
  Package,
  AlertTriangle,
  TrendingUp,
  Search,
  Plus,
  RefreshCw,
  CheckCircle2,
  Pill,
  ShoppingBag,
  Sparkles,
  Trash2,
  Barcode,
  Printer,
  ArrowLeftRight,
  X,
} from "lucide-react";

const initialProducts = [
  {
    id: "prd-201",
    sku: "SKU-101",
    barcode: "8901234567890",
    name: "Amoxicillin 500mg Capsule",
    category: "Pharmacy",
    meta: "Generic: Amoxicillin · Batch #AM-89",
    unit: "Strip",
    costPrice: 6.5,
    sellPrice: 12.0,
    stock: 14,
    reorderLevel: 15,
    targetStock: 40,
  },
  {
    id: "prd-202",
    sku: "SKU-102",
    barcode: "8901234567891",
    name: "Omeprazole 20mg DR",
    category: "Pharmacy",
    meta: "Generic: Omeprazole · Batch #OM-12",
    unit: "Strip",
    costPrice: 4.0,
    sellPrice: 8.5,
    stock: 90,
    reorderLevel: 25,
    targetStock: 100,
  },
  {
    id: "prd-203",
    sku: "SKU-103",
    barcode: "8901234567892",
    name: "Organic Cotton Crew Tee",
    category: "Retail",
    meta: "Size L · Forest Green · Fashion",
    unit: "Piece",
    costPrice: 14.0,
    sellPrice: 29.0,
    stock: 22,
    reorderLevel: 8,
    targetStock: 30,
  },
  {
    id: "prd-204",
    sku: "SKU-104",
    barcode: "8901234567893",
    name: "Cold-Pressed Olive Oil 1L",
    category: "Retail",
    meta: "Pantry & Grocery · Batch #RT-78",
    unit: "Bottle",
    costPrice: 11.5,
    sellPrice: 19.5,
    stock: 6,
    reorderLevel: 12,
    targetStock: 36,
  },
  {
    id: "prd-205",
    sku: "SKU-105",
    barcode: "8901234567894",
    name: "Cetirizine 10mg Tablet",
    category: "Pharmacy",
    meta: "Generic: Cetirizine HCl · Batch #CT-05",
    unit: "Strip",
    costPrice: 2.2,
    sellPrice: 5.0,
    stock: 0,
    reorderLevel: 20,
    targetStock: 60,
  },
  {
    id: "prd-206",
    sku: "SKU-106",
    barcode: "8901234567895",
    name: "Wireless Barcode Scanner Stand",
    category: "Retail",
    meta: "Counter Hardware · Heavy Duty",
    unit: "Unit",
    costPrice: 24.0,
    sellPrice: 45.0,
    stock: 14,
    reorderLevel: 5,
    targetStock: 20,
  },
];

const formatUSD = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toFixed(2)}`;
};

const normalizeProduct = (prod, index = 0) => {
  const isPharmacy =
    prod.isPharmacyItem === true ||
    String(prod.category || prod.mode || "").toLowerCase() === "pharmacy" ||
    String(prod.category || "").toLowerCase() === "medicine";

  return {
    id: prod.id || prod._id || `prd-sync-${index}`,
    sku: prod.sku || `SKU-${100 + index}`,
    barcode: prod.barcode || prod.sku || `8900000000${index}`,
    name: prod.name || "Unnamed Item",
    category: isPharmacy ? "Pharmacy" : "Retail",
    meta:
      prod.meta ||
      prod.generic ||
      `${isPharmacy ? "Pharmacy" : "Retail"} Catalog Item`,
    unit: prod.unit || "Piece",
    costPrice: Number(prod.costPrice ?? prod.purchasePrice ?? 0) || 0,
    sellPrice:
      Number(prod.sellPrice ?? prod.sellingPrice ?? prod.price ?? 0) || 0,
    stock: Number(prod.stock ?? prod.stockQty ?? 0) || 0,
    reorderLevel: Number(prod.reorderLevel ?? prod.lowStockAlert ?? 10) || 10,
    targetStock:
      Number(prod.targetStock ?? (prod.reorderLevel ?? 10) * 2) || 30,
  };
};

export default function Products({
  products,
  storeMode = "all",
  branches = ["Main Store", "Branch 2 (North)", "Branch 3 (City)"],
  activeBranch = "Main Store",
  onTransferStock,
}) {
  const [items, setItems] = useState(() =>
    Array.isArray(products) && products.length > 0
      ? products.map(normalizeProduct)
      : initialProducts
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showAddModalForm, setShowAddModalForm] = useState(false);
  const [bannerText, setBannerText] = useState("");

  useEffect(() => {
    if (Array.isArray(products) && products.length > 0) {
      setItems(products.map(normalizeProduct));
    }
  }, [products]);

  // Barcode Label Print Preview Modal State
  const [labelProduct, setLabelProduct] = useState(null);
  const [labelCopies, setLabelCopies] = useState(4);

  // Stock Transfer Modal State
  const [transferProduct, setTransferProduct] = useState(null);
  const [fromBranch, setFromBranch] = useState(activeBranch || "Main Store");
  const [toBranch, setToBranch] = useState("Branch 2 (North)");
  const [transferQty, setTransferQty] = useState(1);
  const [transferLog, setTransferLog] = useState([]);

  const [newItem, setNewItem] = useState({
    sku: "",
    barcode: "",
    name: "",
    category: storeMode === "pharmacy" ? "Pharmacy" : "Retail",
    meta: "",
    unit: "Piece",
    costPrice: "",
    sellPrice: "",
    stock: "",
    reorderLevel: "10",
    targetStock: "30",
  });

  const activeCategory =
    categoryFilter !== "all"
      ? categoryFilter
      : storeMode === "pharmacy"
      ? "Pharmacy"
      : storeMode === "retail"
      ? "Retail"
      : "all";

  const enrichedItems = useMemo(() => {
    return items
      .map((prod) => {
        const isOut = prod.stock <= 0;
        const isLow = prod.stock <= prod.reorderLevel;
        const suggestedReorderQty = isLow
          ? Math.max(1, (prod.targetStock || prod.reorderLevel * 2) - prod.stock)
          : 0;
        const reorderCost = suggestedReorderQty * prod.costPrice;
        const unitProfit = prod.sellPrice - prod.costPrice;
        const marginPct =
          prod.sellPrice > 0
            ? ((unitProfit / prod.sellPrice) * 100).toFixed(1)
            : "0.0";
        const stockCostValue = prod.costPrice * prod.stock;
        const stockRetailValue = prod.sellPrice * prod.stock;

        return {
          ...prod,
          isOut,
          isLow,
          suggestedReorderQty,
          reorderCost,
          unitProfit,
          marginPct,
          stockCostValue,
          stockRetailValue,
        };
      })
      .filter((prod) => {
        const matchesCat =
          activeCategory === "all" ||
          (activeCategory === "low" && prod.isLow) ||
          prod.category === activeCategory;

        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          prod.name.toLowerCase().includes(q) ||
          prod.sku.toLowerCase().includes(q) ||
          prod.barcode.toLowerCase().includes(q) ||
          prod.meta.toLowerCase().includes(q);

        return matchesCat && matchesQuery;
      });
  }, [items, activeCategory, searchQuery]);

  const metrics = useMemo(() => {
    const totalSKUs = items.length;
    const lowStockCount = items.filter((p) => p.stock <= p.reorderLevel).length;
    const totalInventoryCost = items.reduce(
      (sum, p) => sum + p.costPrice * p.stock,
      0
    );
    const totalReorderBudget = items.reduce((sum, p) => {
      if (p.stock <= p.reorderLevel) {
        const qty = Math.max(
          1,
          (p.targetStock || p.reorderLevel * 2) - p.stock
        );
        return sum + qty * p.costPrice;
      }
      return sum;
    }, 0);

    return {
      totalSKUs,
      lowStockCount,
      totalInventoryCost,
      totalReorderBudget,
    };
  }, [items]);

  const handleCreateProduct = (e) => {
    e.preventDefault();
    const trimmedName = newItem.name.trim();
    if (!trimmedName) {
      setBannerText("Please enter a product or medicine name.");
      return;
    }

    const cost = Math.max(0, Number(newItem.costPrice) || 0);
    const sell = Math.max(cost, Number(newItem.sellPrice) || cost);
    const qty = Math.max(0, parseInt(newItem.stock, 10) || 0);
    const reorderLvl = Math.max(1, parseInt(newItem.reorderLevel, 10) || 10);
    const targetQty = Math.max(
      reorderLvl + 1,
      parseInt(newItem.targetStock, 10) || reorderLvl * 2
    );

    const created = {
      id: `prd-${Date.now()}`,
      sku:
        newItem.sku.trim() ||
        `SKU-${Math.floor(100 + Math.random() * 900)}`,
      barcode:
        newItem.barcode.trim() ||
        `890${Math.floor(100000000 + Math.random() * 900000000)}`,
      name: trimmedName,
      category: newItem.category,
      meta: newItem.meta.trim() || `${newItem.category} Catalog Item`,
      unit: newItem.unit,
      costPrice: cost,
      sellPrice: sell,
      stock: qty,
      reorderLevel: reorderLvl,
      targetStock: targetQty,
    };

    setItems((prev) => [created, ...prev]);
    setNewItem({
      sku: "",
      barcode: "",
      name: "",
      category: storeMode === "pharmacy" ? "Pharmacy" : "Retail",
      meta: "",
      unit: "Piece",
      costPrice: "",
      sellPrice: "",
      stock: "",
      reorderLevel: "10",
      targetStock: "30",
    });
    setShowAddModalForm(false);
    setBannerText(`Added "${created.name}" (${created.sku}) to inventory.`);
  };

  const handleRestockSuggested = (productId, addQty) => {
    const target = items.find((p) => p.id === productId);
    if (!target) return;
    const nextStock = target.stock + addQty;

    setItems((prev) =>
      prev.map((prod) =>
        prod.id === productId ? { ...prod, stock: nextStock } : prod
      )
    );
    setBannerText(
      `Restocked +${addQty} ${target.unit} for ${target.name}. New stock: ${nextStock} ${target.unit}.`
    );
  };

  const handleDeleteProduct = (productId, name) => {
    setItems((prev) => prev.filter((p) => p.id !== productId));
    setBannerText(`Removed "${name}" from product catalog.`);
  };

  const openLabelModal = (prod) => {
    setLabelProduct(prod);
    setLabelCopies(4);
  };

  const openTransferModal = (prod) => {
    const defaultFrom = activeBranch || branches[0] || "Main Store";
    const defaultTo =
      branches.find((b) => b !== defaultFrom) || "Branch 2 (North)";
    setTransferProduct(prod);
    setFromBranch(defaultFrom);
    setToBranch(defaultTo);
    setTransferQty(prod.stock > 0 ? 1 : 0);
  };

  const handleExecuteStockTransfer = (e) => {
    e.preventDefault();
    if (!transferProduct) return;

    const qty = Math.max(1, parseInt(transferQty, 10) || 1);
    if (qty > transferProduct.stock) {
      setBannerText(
        `Cannot transfer ${qty} ${transferProduct.unit}. Only ${transferProduct.stock} ${transferProduct.unit} available.`
      );
      return;
    }

    if (fromBranch === toBranch) {
      setBannerText("Source branch and destination branch must be different.");
      return;
    }

    setItems((prev) =>
      prev.map((p) =>
        p.id === transferProduct.id
          ? { ...p, stock: Math.max(0, p.stock - qty) }
          : p
      )
    );

    const record = {
      id: `trf-${Date.now()}`,
      productName: transferProduct.name,
      sku: transferProduct.sku,
      qty,
      unit: transferProduct.unit,
      fromBranch,
      toBranch,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setTransferLog((prev) => [record, ...prev]);

    if (typeof onTransferStock === "function") {
      onTransferStock(record);
    }

    setBannerText(
      `Transferred ${qty} ${transferProduct.unit} of "${transferProduct.name}" from ${fromBranch} → ${toBranch}.`
    );
    setTransferProduct(null);
  };

  return (
    <div id="products-stock" className="space-y-6 pb-12 text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#071812] via-[#091e16] to-[#06120e] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>PRODUCTS, LOW STOCK, BARCODE LABELS & STOCK TRANSFER</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Products, Stock & Smart Reorder
          </h1>
          <p className="text-xs text-slate-300 sm:text-sm">
            Track Retail & Pharmacy stock levels, low-stock alerts, barcode
            label previews, and multi-branch stock transfers in USD ($).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModalForm((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          <span>{showAddModalForm ? "Close Form" : "Add Product"}</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Catalog SKUs</span>
            <Package className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {metrics.totalSKUs} Items
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            Retail + Pharmacy synced
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Low / Out of Stock</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-300">
            {metrics.lowStockCount} Alerts
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            At or below reorder threshold
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Stock Cost</span>
            <TrendingUp className="h-4 w-4 text-teal-300" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-white">
            {formatUSD(metrics.totalInventoryCost)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Current inventory cost value
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Suggested Reorder Cost</span>
            <RefreshCw className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-300">
            {formatUSD(metrics.totalReorderBudget)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-300">
            To restore target stock levels
          </p>
        </div>
      </div>

      {/* Add New Product Form */}
      {showAddModalForm && (
        <form
          onSubmit={handleCreateProduct}
          className="space-y-4 rounded-2xl border border-emerald-400/30 bg-[#06130f]/95 p-5 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
            <h2 className="text-base font-bold text-white">
              Add New Retail or Pharmacy Product
            </h2>
            <span className="text-xs text-emerald-300">
              Auto-calculates profit margin & reorder need
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] text-slate-400">
                Product / Medicine Name *
              </label>
              <input
                type="text"
                required
                value={newItem.name}
                onChange={(e) =>
                  setNewItem({ ...newItem, name: e.target.value })
                }
                placeholder="e.g. Ibuprofen 400mg"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Category
              </label>
              <select
                value={newItem.category}
                onChange={(e) =>
                  setNewItem({ ...newItem, category: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="Retail">Retail</option>
                <option value="Pharmacy">Pharmacy</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                SKU Code
              </label>
              <input
                type="text"
                value={newItem.sku}
                onChange={(e) =>
                  setNewItem({ ...newItem, sku: e.target.value })
                }
                placeholder="SKU-107"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Barcode
              </label>
              <input
                type="text"
                value={newItem.barcode}
                onChange={(e) =>
                  setNewItem({ ...newItem, barcode: e.target.value })
                }
                placeholder="8901234567899"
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
                value={newItem.costPrice}
                onChange={(e) =>
                  setNewItem({ ...newItem, costPrice: e.target.value })
                }
                placeholder="0.00"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Sell Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newItem.sellPrice}
                onChange={(e) =>
                  setNewItem({ ...newItem, sellPrice: e.target.value })
                }
                placeholder="0.00"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Opening Stock
              </label>
              <input
                type="number"
                min="0"
                value={newItem.stock}
                onChange={(e) =>
                  setNewItem({ ...newItem, stock: e.target.value })
                }
                placeholder="25"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Unit Type
              </label>
              <select
                value={newItem.unit}
                onChange={(e) =>
                  setNewItem({ ...newItem, unit: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              >
                <option value="Piece">Piece</option>
                <option value="Strip">Strip</option>
                <option value="Box">Box</option>
                <option value="Bottle">Bottle</option>
                <option value="Unit">Unit</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Low Stock Alert At
              </label>
              <input
                type="number"
                min="1"
                value={newItem.reorderLevel}
                onChange={(e) =>
                  setNewItem({ ...newItem, reorderLevel: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Target Restock Qty
              </label>
              <input
                type="number"
                min="1"
                value={newItem.targetStock}
                onChange={(e) =>
                  setNewItem({ ...newItem, targetStock: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400">
                Variant / Generic / Notes
              </label>
              <input
                type="text"
                value={newItem.meta}
                onChange={(e) =>
                  setNewItem({ ...newItem, meta: e.target.value })
                }
                placeholder="e.g. Generic: Ibuprofen · Strip of 10"
                className="mt-1 w-full rounded-xl border border-emerald-500/20 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowAddModalForm(false)}
              className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Save Product
            </button>
          </div>
        </form>
      )}

      {/* Search & Category / Low Stock Filter */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4 lg:grid-cols-12">
        <div className="relative lg:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name, SKU, barcode, generic..."
            className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/90 py-2.5 pr-4 pl-10 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-emerald-500/20 bg-slate-950/90 p-1 text-xs lg:col-span-6">
          {[
            { key: "all", label: "All Items" },
            {
              key: "low",
              label: `Low Stock (${metrics.lowStockCount})`,
            },
            { key: "Retail", label: "Retail" },
            { key: "Pharmacy", label: "Pharmacy" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setCategoryFilter(tab.key)}
              className={`flex-1 cursor-pointer rounded-lg px-3 py-2 font-semibold transition ${
                activeCategory === tab.key
                  ? tab.key === "low"
                    ? "bg-amber-400 text-slate-950"
                    : "bg-emerald-500 text-slate-950"
                  : tab.key === "low" && metrics.lowStockCount > 0
                  ? "text-amber-300 hover:bg-amber-500/10"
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

      {/* Recent Stock Transfer Log (if any transfer occurred) */}
      {transferLog.length > 0 && (
        <div className="rounded-2xl border border-sky-500/25 bg-[#07141a]/90 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
              <ArrowLeftRight className="h-4 w-4" />
              <span>Recent Branch Stock Transfers ({transferLog.length})</span>
            </span>
            <span className="text-[11px] text-slate-400">
              Synced with Multi-Branch
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {transferLog.slice(0, 4).map((tr) => (
              <div
                key={tr.id}
                className="rounded-xl border border-sky-500/20 bg-slate-950/75 px-3 py-2 text-[11px] text-slate-200"
              >
                <span className="font-bold text-white">{tr.productName}</span>{" "}
                <span className="font-bold text-emerald-300">
                  ({tr.qty} {tr.unit})
                </span>{" "}
                <span className="text-sky-300">
                  {tr.fromBranch} → {tr.toBranch}
                </span>{" "}
                <span className="text-slate-500">· {tr.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#081510]/90 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-emerald-500/15 bg-emerald-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-300">
              <tr>
                <th className="px-4 py-3.5">Product & SKU</th>
                <th className="px-4 py-3.5">Type & Barcode</th>
                <th className="px-4 py-3.5">Stock Level & Alert</th>
                <th className="px-4 py-3.5">Cost / Price / Margin</th>
                <th className="px-4 py-3.5">Smart Reorder Suggestion</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {enrichedItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-slate-400"
                  >
                    No products match your current search or filter.
                  </td>
                </tr>
              ) : (
                enrichedItems.map((prod, idx) => (
                  <tr
                    key={prod.id || `${prod.sku}-${idx}`}
                    className="transition hover:bg-emerald-950/30"
                  >
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-bold text-white">
                        {prod.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {prod.sku} · {prod.meta}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        {prod.category === "Pharmacy" ? (
                          <Pill className="h-3 w-3" />
                        ) : (
                          <ShoppingBag className="h-3 w-3" />
                        )}
                        {prod.category}
                      </span>
                      <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                        <Barcode className="h-3 w-3" />
                        {prod.barcode}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p
                          className={`text-xs font-extrabold ${
                            prod.isOut
                              ? "text-rose-400"
                              : prod.isLow
                              ? "text-amber-300"
                              : "text-white"
                          }`}
                        >
                          {prod.stock} {prod.unit}
                        </p>
                        {prod.isLow && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                              prod.isOut
                                ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                                : "border-amber-400/40 bg-amber-400/15 text-amber-300"
                            }`}
                          >
                            <AlertTriangle className="h-2.5 w-2.5" />
                            {prod.isOut ? "OUT OF STOCK" : "LOW STOCK"}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Alert ≤ {prod.reorderLevel} {prod.unit}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="text-xs font-bold text-emerald-300">
                        Sell: {formatUSD(prod.sellPrice)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Cost: {formatUSD(prod.costPrice)} · Profit:{" "}
                        {formatUSD(prod.unitProfit)} ({prod.marginPct}%)
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      {prod.isLow ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                            <AlertTriangle className="h-3 w-3" />
                            Buy +{prod.suggestedReorderQty} {prod.unit}
                          </span>
                          <p className="text-[11px] text-slate-400">
                            Est. Cost: {formatUSD(prod.reorderCost)}
                          </p>
                        </div>
                      ) : (
                        <span className="inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          Stock Healthy
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openLabelModal(prod)}
                          title="Barcode Label Print Preview"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/60 px-2 py-1.5 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                        >
                          <Printer className="h-3 w-3 text-emerald-400" />
                          <span>Label</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openTransferModal(prod)}
                          title="Transfer Stock Across Branches"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-950/50 px-2 py-1.5 text-[11px] font-semibold text-sky-200 transition hover:bg-sky-500/20"
                        >
                          <ArrowLeftRight className="h-3 w-3 text-sky-400" />
                          <span>Transfer</span>
                        </button>

                        {prod.isLow && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRestockSuggested(
                                prod.id,
                                prod.suggestedReorderQty
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-emerald-400"
                          >
                            <RefreshCw className="h-3 w-3" />
                            <span>Restock +{prod.suggestedReorderQty}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id, prod.name)}
                          title="Delete Product"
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

      {/* BARCODE LABEL PRINT PREVIEW MODAL */}
      {labelProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-emerald-500/30 bg-[#071510] p-6 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
              <div className="flex items-center gap-2">
                <Barcode className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  Barcode Label Print Preview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLabelProduct(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-white">
                  {labelProduct.name}
                </p>
                <p className="text-xs text-slate-400">
                  SKU: {labelProduct.sku} · Price:{" "}
                  {formatUSD(labelProduct.sellPrice)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-300">Stickers:</label>
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={labelCopies}
                  onChange={(e) =>
                    setLabelCopies(
                      Math.min(24, Math.max(1, parseInt(e.target.value, 10) || 1))
                    )
                  }
                  className="w-16 rounded-lg border border-emerald-500/30 bg-slate-950 px-2.5 py-1.5 text-center text-xs font-bold text-white"
                />
              </div>
            </div>

            {/* Sticker Preview Grid */}
            <div className="mt-4 grid max-h-72 grid-cols-1 gap-3 overflow-y-auto rounded-xl border border-emerald-500/15 bg-slate-950/75 p-4 sm:grid-cols-2">
              {Array.from({ length: labelCopies }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-dashed border-slate-400 bg-white p-3 text-slate-950 shadow-sm"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                    <span>SmartxPOS Pro</span>
                    <span>{labelProduct.sku}</span>
                  </div>
                  <p className="mt-1 truncate text-xs font-extrabold">
                    {labelProduct.name}
                  </p>
                  <p className="text-xs font-bold text-emerald-700">
                    Price: {formatUSD(labelProduct.sellPrice)} /{" "}
                    {labelProduct.unit}
                  </p>
                  {/* Visual Barcode Lines */}
                  <div className="mt-2 flex h-8 items-end gap-[2px] overflow-hidden bg-white px-1">
                    {Array.from({ length: 34 }).map((__, barIdx) => (
                      <span
                        key={barIdx}
                        style={{
                          width: barIdx % 3 === 0 ? "3px" : "1.5px",
                          height: barIdx % 4 === 0 ? "100%" : "82%",
                        }}
                        className="inline-block bg-slate-950"
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-center font-mono text-[10px] font-bold tracking-widest">
                    {labelProduct.barcode}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLabelProduct(null)}
                className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                <Printer className="h-4 w-4" />
                <span>Print Labels</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BRANCH STOCK TRANSFER MODAL */}
      {transferProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleExecuteStockTransfer}
            className="w-full max-w-md rounded-2xl border border-sky-500/30 bg-[#07151a] p-6 text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-sky-500/15 pb-3">
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="h-5 w-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">
                  Transfer Stock Between Branches
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTransferProduct(null)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3">
                <p className="text-sm font-bold text-white">
                  {transferProduct.name}
                </p>
                <p className="mt-0.5 text-slate-400">
                  Available Stock:{" "}
                  <span className="font-bold text-emerald-300">
                    {transferProduct.stock} {transferProduct.unit}
                  </span>
                </p>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400">
                  From Branch
                </label>
                <select
                  value={fromBranch}
                  onChange={(e) => setFromBranch(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-sky-500/25 bg-slate-950 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400">
                  To Branch
                </label>
                <select
                  value={toBranch}
                  onChange={(e) => setToBranch(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-sky-500/25 bg-slate-950 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                >
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400">
                  Transfer Quantity ({transferProduct.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  max={Math.max(1, transferProduct.stock)}
                  required
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-sky-500/25 bg-slate-950 px-3 py-2 text-xs font-bold text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTransferProduct(null)}
                className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Confirm Transfer</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}