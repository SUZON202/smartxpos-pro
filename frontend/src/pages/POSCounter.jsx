import React, { useMemo, useState } from "react";
import {
  ScanBarcode,
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  TrendingUp,
  ShieldAlert,
  Pill,
  ShoppingBag,
  Receipt,
  CheckCircle2,
  UserCheck,
  Percent,
} from "lucide-react";
import { useCurrency } from "../context/CurrencyContext";
import CurrencyToggle from "../components/CurrencyToggle";

const toNumber = (val, fallback = 0) => {
  if (typeof val === "number") return Number.isFinite(val) ? val : fallback;
  if (typeof val === "string") {
    const cleaned = Number(val.replace(/[^0-9.-]+/g, ""));
    return Number.isFinite(cleaned) ? cleaned : fallback;
  }
  return fallback;
};

const getItemId = (item) => item?.id || item?._id;

const isPharmacyProduct = (item) => {
  if (!item) return false;
  if (item.isPharmacyItem === true) return true;
  const cat = String(item.category || item.mode || "").toLowerCase();
  return cat === "pharmacy" || cat === "medicine";
};

const getUnitPrice = (item) => {
  if (!item) return 0;
  const candidates = [
    item.price,
    item.sellPrice,
    item.sellingPrice,
    item.mrp,
    item.rate,
    item.unitPrice,
    item.salePrice,
  ];
  for (const cand of candidates) {
    if (cand !== undefined && cand !== null && cand !== "") {
      const parsed = toNumber(cand, NaN);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
  }
  return toNumber(item.price ?? item.sellPrice ?? item.mrp ?? 0, 0);
};

const getUnitCost = (item) => {
  if (!item) return 0;
  const candidates = [
    item.costPrice,
    item.purchasePrice,
    item.buyPrice,
    item.cost,
  ];
  for (const cand of candidates) {
    if (cand !== undefined && cand !== null && cand !== "") {
      const parsed = toNumber(cand, NaN);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
  }
  return 0;
};

export default function POSCounter({
  products = [],
  customers = [],
  storeMode = "all",
  activeBranch = "Main Store",
  activeRole = "Admin",
  onCompleteSale,
}) {
  const { formatMoney, symbol } = useCurrency();

  const [barcodeInput, setBarcodeInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [cart, setCart] = useState([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const effectiveFilter =
    typeFilter !== "all"
      ? typeFilter
      : storeMode === "pharmacy"
      ? "Pharmacy"
      : storeMode === "retail"
      ? "Retail"
      : "all";

  const { filteredProducts, usedFallbackAll } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matchesSearchFn = (item) =>
      !q ||
      (item.name || "").toLowerCase().includes(q) ||
      (item.barcode || "").toLowerCase().includes(q) ||
      (item.sku || "").toLowerCase().includes(q) ||
      (item.generic || "").toLowerCase().includes(q) ||
      (item.batch || "").toLowerCase().includes(q);

    const strictMatches = products.filter((item) => {
      const pharmacyFlag = isPharmacyProduct(item);
      const matchesMode =
        effectiveFilter === "all" ||
        (effectiveFilter === "Pharmacy" && pharmacyFlag) ||
        (effectiveFilter === "Retail" && !pharmacyFlag);
      return matchesMode && matchesSearchFn(item);
    });

    if (strictMatches.length > 0 || effectiveFilter === "all" || q) {
      return { filteredProducts: strictMatches, usedFallbackAll: false };
    }

    const fallbackMatches = products.filter(matchesSearchFn);
    return {
      filteredProducts: fallbackMatches,
      usedFallbackAll: fallbackMatches.length > 0,
    };
  }, [products, effectiveFilter, searchQuery]);

  const addProductToCart = (productId) => {
    const product = products.find((p) => getItemId(p) === productId);
    if (!product) {
      setStatusMessage("No product found for this barcode or selection.");
      return;
    }

    const resolvedId = getItemId(product);
    const availableStock = toNumber(product.stock ?? product.stockQty, 0);
    if (availableStock <= 0) {
      setStatusMessage(`${product.name} is out of stock.`);
      return;
    }

    const unitPrice = getUnitPrice(product);
    const unitCost = getUnitCost(product);
    const displayCategory = isPharmacyProduct(product)
      ? "Pharmacy"
      : product.category || "Retail";

    let feedback = `Added ${product.name}${product.barcode ? ` (${product.barcode})` : ""} to bill.`;

    setCart((prev) => {
      const existing = prev.find((c) => getItemId(c) === resolvedId);
      if (existing) {
        if (existing.qty >= availableStock) {
          feedback = `Max stock (${availableStock} ${product.unit || "pcs"}) reached for ${product.name}.`;
          return prev;
        }
        return prev.map((c) =>
          getItemId(c) === resolvedId
            ? {
                ...c,
                qty: c.qty + 1,
                price: unitPrice > 0 ? unitPrice : c.price,
                costPrice: unitCost,
                maxStock: availableStock,
              }
            : c
        );
      }
      return [
        ...prev,
        {
          id: resolvedId,
          _id: product._id || resolvedId,
          barcode: product.barcode || product.sku || "",
          name: product.name,
          category: displayCategory,
          batch: product.batch || "",
          expiry: product.expiry || null,
          unit: product.unit || "pcs",
          costPrice: unitCost,
          price: unitPrice,
          maxStock: availableStock,
          qty: 1,
        },
      ];
    });

    setStatusMessage(feedback);
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const cleaned = barcodeInput.trim();
    if (!cleaned) return;

    const matched = products.find(
      (p) =>
        (p.barcode || "").toLowerCase() === cleaned.toLowerCase() ||
        (p.sku || "").toLowerCase() === cleaned.toLowerCase() ||
        (p.name || "").toLowerCase().includes(cleaned.toLowerCase())
    );

    if (matched) {
      addProductToCart(getItemId(matched));
      setBarcodeInput("");
    } else {
      setStatusMessage(`Barcode "${cleaned}" not found in catalog.`);
    }
  };

  const updateCartQty = (id, delta) => {
    let stockNotice = "";
    setCart((prev) =>
      prev
        .map((item) => {
          if (getItemId(item) !== id) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.maxStock) {
            stockNotice = `Only ${item.maxStock} ${item.unit || "pcs"} available in stock.`;
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter(Boolean)
    );
    if (stockNotice) {
      setStatusMessage(stockNotice);
    }
  };

  const removeCartItem = (id) => {
    setCart((prev) => prev.filter((item) => getItemId(item) !== id));
  };

  const summary = useMemo(() => {
    const subtotal = cart.reduce(
      (acc, row) => acc + getUnitPrice(row) * toNumber(row.qty, 0),
      0
    );
    const totalCost = cart.reduce(
      (acc, row) => acc + getUnitCost(row) * toNumber(row.qty, 0),
      0
    );
    const validDiscount = Math.max(
      0,
      Math.min(toNumber(discountAmount, 0), subtotal)
    );
    const grandTotal = Math.max(0, subtotal - validDiscount);
    const netProfit = grandTotal - totalCost;
    const totalUnits = cart.reduce((acc, row) => acc + toNumber(row.qty, 0), 0);

    return {
      subtotal,
      totalCost,
      discount: validDiscount,
      grandTotal,
      netProfit,
      totalUnits,
    };
  }, [cart, discountAmount]);

  const handleCheckout = async () => {
    if (isSubmitting) return;

    if (cart.length === 0) {
      setStatusMessage("Add at least one item before completing a bill.");
      return;
    }

    if (paymentMethod === "Due / Credit" && !selectedCustomerId) {
      setStatusMessage(
        "Please select a registered customer from the dropdown for Due / Credit sales."
      );
      return;
    }

    const matchedCustomer = customers.find(
      (c) => (c.id || c._id) === selectedCustomerId
    );
    const resolvedCustomerName = matchedCustomer
      ? matchedCustomer.name
      : customerName.trim() || "Walk-in Customer";

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    const receiptPayload = {
      id: invoiceNumber,
      invoiceNumber,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toLocaleString(),
      customerId: matchedCustomer ? matchedCustomer.id || matchedCustomer._id : null,
      customerName: resolvedCustomerName,
      customer: resolvedCustomerName,
      paymentMethod,
      branch: activeBranch,
      staffRole: activeRole,
      items: cart.map((item) => {
        const unitPrice = getUnitPrice(item);
        const unitCost = getUnitCost(item);
        const qty = toNumber(item.qty, 0);
        return {
          ...item,
          price: unitPrice,
          costPrice: unitCost,
          lineTotal: unitPrice * qty,
          lineProfit: (unitPrice - unitCost) * qty,
        };
      }),
      subtotal: summary.subtotal,
      discount: summary.discount,
      total: summary.grandTotal,
      grandTotal: summary.grandTotal,
      profit: summary.netProfit,
      netProfit: summary.netProfit,
    };

    try {
      setIsSubmitting(true);
      if (typeof onCompleteSale === "function") {
        await onCompleteSale(receiptPayload, cart);
      }

      setCart([]);
      setDiscountAmount(0);
      setSelectedCustomerId("");
      setCustomerName("Walk-in Customer");
      setStatusMessage(
        paymentMethod === "Due / Credit"
          ? `Invoice ${invoiceNumber} saved & ${formatMoney(
              summary.grandTotal,
              { fromCurrency: "USD", decimals: 2 }
            )} added to ${resolvedCustomerName}'s due balance.`
          : `Invoice ${invoiceNumber} generated & stock synced across all modules.`
      );
    } catch (err) {
      setStatusMessage(err?.message || "Checkout failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="pos-counter" className="space-y-6 pb-12 text-slate-100">
      {/* Header & Live Profit/Bill Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#071812] via-[#091e16] to-[#06120e] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ScanBarcode className="h-3.5 w-3.5 text-emerald-400" />
            <span>SMART BARCODE BILLING</span>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-white">
              {activeBranch} · {activeRole}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            POS Counter & Instant Checkout
          </h1>
          <p className="text-xs text-slate-300 sm:text-sm">
            Scan barcode or click items to build invoices with automatic stock
            deduction, FEFO batch sync, customer due ledger & live net profit.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <CurrencyToggle />
          <div className="grid grid-cols-2 gap-3 sm:w-auto">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/50 px-4 py-2.5">
              <p className="text-[11px] text-slate-400">Current Bill Profit</p>
              <p className="text-base font-extrabold text-emerald-300">
                {formatMoney(summary.netProfit, {
                  fromCurrency: "USD",
                  decimals: 2,
                })}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/50 px-4 py-2.5">
              <p className="text-[11px] text-slate-400">Cart Items</p>
              <p className="text-base font-extrabold text-white">
                {summary.totalUnits} Units
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Barcode Scanner Input & Filter Bar */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4 lg:grid-cols-12">
        <form
          onSubmit={handleBarcodeSubmit}
          className="flex flex-col gap-2 sm:flex-row lg:col-span-6"
        >
          <div className="relative flex-1">
            <ScanBarcode className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-400" />
            <input
              id="pos-barcode-input"
              name="barcode"
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Scan or type barcode (e.g. 8901234567890) & press Enter"
              className="w-full rounded-xl border border-emerald-500/25 bg-slate-950/90 py-2.5 pr-4 pl-10 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none sm:text-sm"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 sm:text-sm"
          >
            Add by Scan
          </button>
        </form>

        <div className="relative lg:col-span-3">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="pos-product-search"
            name="productSearch"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search medicine, SKU, batch..."
            className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/90 py-2.5 pr-4 pl-10 text-xs text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex items-center justify-between gap-1 rounded-xl border border-emerald-500/20 bg-slate-950/90 p-1 text-xs lg:col-span-3">
          {[
            { key: "all", label: "All" },
            { key: "Retail", label: "Retail" },
            { key: "Pharmacy", label: "Pharmacy" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key)}
              className={`flex-1 cursor-pointer rounded-lg py-2 font-semibold transition ${
                effectiveFilter === tab.key
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-xs font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main Split Grid: Product Catalog + Live Invoice Cart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Product & Medicine Grid */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing {filteredProducts.length} available items
              {usedFallbackAll
                ? ` (no ${effectiveFilter} items, showing catalog)`
                : ""}
            </span>
            <span>Click any card to add</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredProducts.map((item, idx) => {
              const itemId = getItemId(item);
              const rowKey = itemId || item.sku || `prod-${idx}`;
              const pharmacyFlag = isPharmacyProduct(item);
              const badgeLabel = pharmacyFlag
                ? "Pharmacy"
                : item.category || "Retail";
              const unitPrice = getUnitPrice(item);
              const unitCost = getUnitCost(item);
              const currentStock = toNumber(item.stock ?? item.stockQty, 0);
              const isLowStock =
                currentStock <= toNumber(item.reorderLevel ?? item.lowStockAlert, 10);
              const isNearExpiry =
                item.expiry &&
                new Date(item.expiry) <=
                  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

              return (
                <button
                  key={rowKey}
                  type="button"
                  onClick={() => addProductToCart(itemId)}
                  disabled={currentStock <= 0}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-emerald-500/20 bg-[#081510]/90 p-4 text-left transition hover:border-emerald-400 hover:bg-emerald-950/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        {pharmacyFlag ? (
                          <Pill className="h-3 w-3" />
                        ) : (
                          <ShoppingBag className="h-3 w-3" />
                        )}
                        {badgeLabel}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        #{item.barcode || item.sku || "N/A"}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-white group-hover:text-emerald-300">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-400">{item.generic}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                      {item.batch && (
                        <span className="rounded bg-white/[0.04] px-2 py-0.5 text-slate-300">
                          Batch: {item.batch}
                        </span>
                      )}
                      {item.expiry && (
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                            isNearExpiry
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-white/[0.04] text-slate-300"
                          }`}
                        >
                          {isNearExpiry && <ShieldAlert className="h-3 w-3" />}
                          Exp: {item.expiry}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-white/5 pt-3">
                    <div>
                      <p className="text-base font-extrabold text-emerald-300">
                        {formatMoney(unitPrice, {
                          fromCurrency: "USD",
                          decimals: 2,
                        })}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Cost:{" "}
                        {formatMoney(unitCost, {
                          fromCurrency: "USD",
                          decimals: 2,
                        })}{" "}
                        ·{" "}
                        <span
                          className={
                            isLowStock ? "font-semibold text-amber-300" : ""
                          }
                        >
                          Stock: {currentStock} {item.unit || "pcs"}
                        </span>
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-xs font-bold text-emerald-200 group-hover:bg-emerald-500 group-hover:text-slate-950">
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Billing Cart & Checkout */}
        <div className="lg:col-span-5">
          <div className="sticky top-4 space-y-4 rounded-2xl border border-emerald-500/25 bg-[#06130f]/95 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">
                  Current Invoice
                </h2>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="cursor-pointer text-xs font-semibold text-rose-300 hover:text-rose-200"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Customer & Payment Method */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <select
                  id="pos-customer-select"
                  name="customerId"
                  value={selectedCustomerId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedCustomerId(id);
                    const found = customers.find((c) => (c.id || c._id) === id);
                    setCustomerName(found ? found.name : "Walk-in Customer");
                  }}
                  className="rounded-xl border border-emerald-500/20 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="">Walk-in Customer</option>
                  {customers.map((cus, idx) => {
                    const cusKey = cus.id || cus._id || `cus-${idx}`;
                    return (
                      <option key={cusKey} value={cus.id || cus._id}>
                        {cus.name} (Due:{" "}
                        {formatMoney(cus.dueBalance, {
                          fromCurrency: "USD",
                          decimals: 2,
                        })}
                        )
                      </option>
                    );
                  })}
                </select>

                <select
                  id="pos-payment-method"
                  name="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="rounded-xl border border-emerald-500/20 bg-slate-950/90 px-3 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="Cash">Payment: Cash</option>
                  <option value="Card">Payment: Card</option>
                  <option value="Mobile Wallet">Payment: Mobile Wallet</option>
                  <option value="Due / Credit">Payment: Due / Credit</option>
                </select>
              </div>

              {!selectedCustomerId && (
                <div className="relative">
                  <UserCheck className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="pos-customer-name"
                    name="customerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Customer name"
                    className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/90 py-2 pr-3 pl-8 text-xs text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Cart Items List */}
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="rounded-xl border border-dashed border-emerald-500/20 bg-emerald-950/20 py-10 text-center text-xs text-slate-400">
                  Scan a barcode or select a product to start billing.
                </div>
              ) : (
                cart.map((row, idx) => {
                  const rowId = getItemId(row);
                  const rowKey = rowId || row.barcode || `cart-${idx}`;
                  const rowPrice = getUnitPrice(row);
                  const rowQty = toNumber(row.qty, 0);
                  return (
                    <div
                      key={rowKey}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-white">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatMoney(rowPrice, {
                            fromCurrency: "USD",
                            decimals: 2,
                          })}{" "}
                          × {rowQty} ={" "}
                          <span className="font-semibold text-emerald-300">
                            {formatMoney(rowPrice * rowQty, {
                              fromCurrency: "USD",
                              decimals: 2,
                            })}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(rowId, -1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-emerald-500/25 bg-slate-950 text-slate-200 hover:border-emerald-400"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-white">
                          {rowQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(rowId, 1)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-emerald-500/25 bg-slate-950 text-slate-200 hover:border-emerald-400"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCartItem(rowId)}
                          className="ml-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Discount Input */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/15 bg-emerald-950/30 px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Percent className="h-4 w-4 text-emerald-400" />
                <label htmlFor="pos-bill-discount">
                  Bill Discount ({symbol})
                </label>
              </div>
              <input
                id="pos-bill-discount"
                name="billDiscount"
                type="number"
                min="0"
                step="0.5"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-24 rounded-lg border border-emerald-500/25 bg-slate-950 px-2.5 py-1 text-right text-xs font-bold text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            {/* Totals & Profit Breakdown */}
            <div className="space-y-1.5 border-t border-emerald-500/15 pt-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span>
                  {formatMoney(summary.subtotal, {
                    fromCurrency: "USD",
                    decimals: 2,
                  })}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Discount</span>
                <span>
                  -
                  {formatMoney(summary.discount, {
                    fromCurrency: "USD",
                    decimals: 2,
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between text-emerald-300">
                <span className="inline-flex items-center gap-1 font-medium">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Estimated Net Profit
                </span>
                <span className="font-bold">
                  {formatMoney(summary.netProfit, {
                    fromCurrency: "USD",
                    decimals: 2,
                  })}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-base font-extrabold text-white">
                <span>Grand Total</span>
                <span className="text-emerald-400">
                  {formatMoney(summary.grandTotal, {
                    fromCurrency: "USD",
                    decimals: 2,
                  })}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Receipt className="h-4 w-4" />
              <span>
                {isSubmitting
                  ? "Processing Sale..."
                  : "Complete Sale & Generate Receipt"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}