import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

const RAW_API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const API_BASE = RAW_API.endsWith("/api") ? RAW_API : `${RAW_API}/api`;
const STORAGE_KEY = "smartxpos_pro_shared_state_v1";
const TOKEN_STORAGE_KEY = "smartxpos_token";
const USER_STORAGE_KEY = "smartxpos_user";

const getStoredToken = () => {
  try {
    return (
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      localStorage.getItem("token") ||
      ""
    ).trim();
  } catch {
    return "";
  }
};

const apiClient = axios.create({
  baseURL: API_BASE,
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const defaultBatches = [
  {
    id: "bat-101",
    batchNumber: "CT-05",
    medicineName: "Cetirizine 10mg Tablet",
    genericName: "Cetirizine HCl",
    supplier: "MedCore Pharma",
    mfgDate: "2025-06-28",
    expiryDate: "2026-12-28",
    costPrice: 2.2,
    mrp: 5.0,
    stockQty: 18,
    unit: "Strip",
  },
  {
    id: "bat-102",
    batchNumber: "AM-89",
    medicineName: "Amoxicillin 500mg Capsule",
    genericName: "Amoxicillin",
    supplier: "Apex BioLabs",
    mfgDate: "2025-07-19",
    expiryDate: "2027-01-19",
    costPrice: 6.5,
    mrp: 12.0,
    stockQty: 32,
    unit: "Strip",
  },
  {
    id: "bat-103",
    batchNumber: "AZ-31",
    medicineName: "Azithromycin 250mg Tab",
    genericName: "Azithromycin",
    supplier: "GlobalRx Supply",
    mfgDate: "2025-08-10",
    expiryDate: "2027-02-10",
    costPrice: 9.0,
    mrp: 16.5,
    stockQty: 14,
    unit: "Strip",
  },
  {
    id: "bat-104",
    batchNumber: "OM-12",
    medicineName: "Omeprazole 20mg DR",
    genericName: "Omeprazole",
    supplier: "MedCore Pharma",
    mfgDate: "2025-11-10",
    expiryDate: "2027-05-10",
    costPrice: 4.0,
    mrp: 8.5,
    stockQty: 90,
    unit: "Strip",
  },
  {
    id: "bat-105",
    batchNumber: "MT-77",
    medicineName: "Metformin 500mg ER",
    genericName: "Metformin Hydrochloride",
    supplier: "CareWell Distributors",
    mfgDate: "2025-12-01",
    expiryDate: "2027-11-20",
    costPrice: 3.1,
    mrp: 6.5,
    stockQty: 55,
    unit: "Box",
  },
];

const defaultCatalog = [
  {
    id: "prd-101",
    barcode: "8901234567890",
    name: "Amoxicillin 500mg Capsule",
    category: "Pharmacy",
    generic: "Amoxicillin",
    batch: "AM-89",
    expiry: "2027-01-19",
    costPrice: 6.5,
    price: 12.0,
    stock: 32,
    unit: "Strip",
    reorderLevel: 15,
  },
  {
    id: "prd-102",
    barcode: "8901234567891",
    name: "Omeprazole 20mg DR",
    category: "Pharmacy",
    generic: "Omeprazole",
    batch: "OM-12",
    expiry: "2027-05-10",
    costPrice: 4.0,
    price: 8.5,
    stock: 90,
    unit: "Strip",
    reorderLevel: 25,
  },
  {
    id: "prd-103",
    barcode: "8901234567892",
    name: "Organic Cotton Crew Tee",
    category: "Retail",
    generic: "Size L · Forest Green",
    batch: "RT-44",
    expiry: null,
    costPrice: 14.0,
    price: 29.0,
    stock: 22,
    unit: "Piece",
    reorderLevel: 8,
  },
  {
    id: "prd-104",
    barcode: "8901234567893",
    name: "Cold-Pressed Olive Oil 1L",
    category: "Retail",
    generic: "Pantry & Grocery",
    batch: "RT-78",
    expiry: "2027-09-30",
    costPrice: 11.5,
    price: 19.5,
    stock: 6,
    unit: "Bottle",
    reorderLevel: 10,
  },
  {
    id: "prd-105",
    barcode: "8901234567894",
    name: "Cetirizine 10mg Tablet",
    category: "Pharmacy",
    generic: "Cetirizine HCl",
    batch: "CT-05",
    expiry: "2026-12-28",
    costPrice: 2.2,
    price: 5.0,
    stock: 18,
    unit: "Strip",
    reorderLevel: 20,
  },
  {
    id: "prd-106",
    barcode: "8901234567895",
    name: "Wireless Barcode Scanner Stand",
    category: "Retail",
    generic: "Counter Hardware",
    batch: "HW-09",
    expiry: null,
    costPrice: 24.0,
    price: 45.0,
    stock: 14,
    unit: "Unit",
    reorderLevel: 5,
  },
];

const defaultCustomers = [
  {
    id: "cus-101",
    name: "Liam Anderson",
    phone: "+1 (415) 890-2314",
    segment: "Pharmacy & Wellness",
    tier: "Gold",
    points: 420,
    totalSpend: 1480.0,
    dueBalance: 65.0,
    lastVisit: "2026-12-05",
  },
  {
    id: "cus-102",
    name: "Sophia Martinez",
    phone: "+1 (312) 640-7789",
    segment: "Retail & Grocery",
    tier: "Silver",
    points: 215,
    totalSpend: 860.5,
    dueBalance: 120.0,
    lastVisit: "2026-12-06",
  },
  {
    id: "cus-103",
    name: "Noah Wilson",
    phone: "+1 (646) 309-5512",
    segment: "All-in-One Regular",
    tier: "Gold",
    points: 590,
    totalSpend: 2140.0,
    dueBalance: 0.0,
    lastVisit: "2026-12-07",
  },
  {
    id: "cus-104",
    name: "Olivia Taylor",
    phone: "+1 (206) 712-9043",
    segment: "Pharmacy Refill",
    tier: "Bronze",
    points: 95,
    totalSpend: 340.0,
    dueBalance: 42.5,
    lastVisit: "2026-12-02",
  },
];

export const defaultBranches = [
  {
    id: "main-store",
    name: "Main Store",
    type: "Retail & Pharmacy",
    manager: "Shafiq Suzon",
    terminalStatus: "Online",
  },
  {
    id: "branch-2",
    name: "Branch 2",
    type: "Pharmacy Hub",
    manager: "Dr. Lucas Bennett",
    terminalStatus: "Online",
  },
  {
    id: "branch-3",
    name: "Branch 3",
    type: "Retail Outlet",
    manager: "Chloe Hayes",
    terminalStatus: "Online",
  },
];

export const ROLE_PERMISSIONS = {
  Admin: {
    allowedTabs: [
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
    canDelete: true,
    canEditSettings: true,
    canViewPL: true,
  },
  Pharmacist: {
    allowedTabs: [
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
    canDelete: false,
    canEditSettings: false,
    canViewPL: false,
  },
  Cashier: {
    allowedTabs: [
      "home",
      "pos",
      "products",
      "customers",
      "faq",
      "contact",
    ],
    canDelete: false,
    canEditSettings: false,
    canViewPL: false,
  },
};

export const formatUSD = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return `$${safe.toFixed(2)}`;
};

export const computeTier = (points) => {
  if (points >= 400) return "Gold";
  if (points >= 180) return "Silver";
  return "Bronze";
};

export const getDaysRemaining = (expiryDateStr) => {
  if (!expiryDateStr) return Infinity;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  const diffMs = exp.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

const mapBackendProduct = (p) => ({
  id: p._id,
  _id: p._id,
  barcode: p.barcode || p.sku || "",
  sku: p.sku || "",
  name: p.name,
  category: p.isPharmacyItem ? "Pharmacy" : p.category || "Retail",
  generic: p.category || "General",
  batch: "BATCH-LIVE",
  expiry: null,
  costPrice: Number(p.costPrice ?? 0),
  price: Number(p.sellingPrice ?? 0),
  stock: Number(p.stockQty ?? 0),
  unit: p.unit || "pcs",
  reorderLevel: Number(p.lowStockAlert ?? 10),
});

const mapBackendBatch = (b) => ({
  id: b._id,
  _id: b._id,
  productId: typeof b.product === "object" ? b.product?._id : b.product,
  batchNumber: b.batchNumber,
  medicineName: typeof b.product === "object" ? b.product?.name : "Medicine",
  genericName: typeof b.product === "object" ? b.product?.category : "Medicine",
  supplier: "MongoDB Live",
  mfgDate: b.manufactureDate ? b.manufactureDate.slice(0, 10) : "2026-01-01",
  expiryDate: b.expiryDate ? b.expiryDate.slice(0, 10) : "",
  costPrice: Number(b.costPrice ?? 0),
  mrp: Number(b.sellingPrice ?? 0),
  stockQty: Number(b.quantity ?? 0),
  unit: "pcs",
  status: b.status || "active",
});

const mapBackendSale = (s) => ({
  id: s._id,
  invoiceNumber: s.invoiceNumber,
  createdAt: s.createdAt ? new Date(s.createdAt).toLocaleString() : "",
  customerId: null,
  customerName: s.customerName || "Walk-in Customer",
  paymentMethod: s.paymentMethod || "cash",
  branch: "Main Store",
  staffRole: "Admin",
  earnedPoints: Math.round((s.grandTotal || 0) * 2),
  isDueSale: (s.dueAmount || 0) > 0,
  items: (s.items || []).map((item) => ({
    ...item,
    lineTotal: item.subtotal,
    qty: item.quantity,
    price: item.unitPrice,
  })),
  subtotal: s.subtotal || 0,
  discount: s.discountAmount || 0,
  grandTotal: s.grandTotal || 0,
  netProfit: 0,
});

const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        products: defaultCatalog,
        batches: defaultBatches,
        customers: defaultCustomers,
        sales: [],
        branches: defaultBranches,
        activeBranch: "Main Store",
        activeRole: "Admin",
      };
    }
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) ? parsed.products : defaultCatalog,
      batches: Array.isArray(parsed.batches) ? parsed.batches : defaultBatches,
      customers: Array.isArray(parsed.customers) ? parsed.customers : defaultCustomers,
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      branches: Array.isArray(parsed.branches) ? parsed.branches : defaultBranches,
      activeBranch: parsed.activeBranch || "Main Store",
      activeRole: ROLE_PERMISSIONS[parsed.activeRole] ? parsed.activeRole : "Admin",
    };
  } catch {
    return {
      products: defaultCatalog,
      batches: defaultBatches,
      customers: defaultCustomers,
      sales: [],
      branches: defaultBranches,
      activeBranch: "Main Store",
      activeRole: "Admin",
    };
  }
};

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const initial = useMemo(() => loadInitialState(), []);

  const [products, setProducts] = useState(initial.products);
  const [batches, setBatches] = useState(initial.batches);
  const [customers, setCustomers] = useState(initial.customers);
  const [sales, setSales] = useState(initial.sales);
  const [branches, setBranches] = useState(initial.branches);
  const [activeBranch, setActiveBranch] = useState(initial.activeBranch);
  const [activeRole, setActiveRole] = useState(initial.activeRole);
  const [authToken, setAuthToken] = useState(() => getStoredToken());
  const [authUser, setAuthUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const clearAuthSession = () => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem("token");
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAuthToken("");
    setAuthUser(null);
    setIsBackendConnected(false);
  };

  const loginToBackend = async (email, password) => {
    const res = await apiClient.post("/auth/login", { email, password });
    const { token, user } = res.data || {};
    if (!token) {
      throw new Error("No token returned from login");
    }
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      }
    } catch {
      // Ignore storage errors
    }
    setAuthToken(token);
    setAuthUser(user || null);
    await fetchFromBackend(token);
    return res.data;
  };

  const logoutFromBackend = () => {
    clearAuthSession();
  };

  const fetchFromBackend = async (explicitToken = "") => {
    const token = (explicitToken || authToken || getStoredToken()).trim();
    if (!token) {
      setIsBackendConnected(false);
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [prodRes, batchRes, salesRes] = await Promise.all([
        apiClient.get("/products", { headers }),
        apiClient.get("/batches", { headers }),
        apiClient.get("/pos/sales", { headers }),
      ]);

      if (prodRes.data?.success && Array.isArray(prodRes.data.data)) {
        setProducts(prodRes.data.data.map(mapBackendProduct));
      }
      if (batchRes.data?.success && Array.isArray(batchRes.data.data)) {
        setBatches(batchRes.data.data.map(mapBackendBatch));
      }
      if (salesRes.data?.success && Array.isArray(salesRes.data.data)) {
        setSales(salesRes.data.data.map(mapBackendSale));
      }
      setIsBackendConnected(true);
    } catch (err) {
      if (err?.response?.status === 401) {
        clearAuthSession();
        return;
      }
      console.warn("Backend API not reachable, using local data:", err.message);
      setIsBackendConnected(false);
    }
  };

  useEffect(() => {
    if (!authToken) {
      setIsBackendConnected(false);
      return;
    }
    fetchFromBackend(authToken);
  }, [authToken]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          products,
          batches,
          customers,
          sales,
          branches,
          activeBranch,
          activeRole,
        })
      );
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [products, batches, customers, sales, branches, activeBranch, activeRole]);

  const rolePermissions = ROLE_PERMISSIONS[activeRole] || ROLE_PERMISSIONS.Admin;

  const canAccessTab = (tabId) => {
    if (!tabId) return true;
    return rolePermissions.allowedTabs.includes(tabId);
  };

  const addBatchToStore = async (batchInput) => {
    const batchNo = batchInput.batchNumber.trim().toUpperCase();
    const medName = batchInput.medicineName.trim();
    const cost = Math.max(0, Number(batchInput.costPrice) || 0);
    const mrp = Math.max(cost, Number(batchInput.mrp) || cost);
    const qty = Math.max(1, parseInt(batchInput.stockQty, 10) || 1);
    const expiryDate = batchInput.expiryDate || "2027-06-30";
    const unit = batchInput.unit || "Strip";

    if (getStoredToken()) {
      try {
        let existingProduct = products.find(
          (p) => p.name.trim().toLowerCase() === medName.toLowerCase() && p._id
        );

        if (!existingProduct) {
          const prodCreate = await apiClient.post("/products", {
            name: medName,
            sku: `MED-${Date.now().toString().slice(-6)}`,
            barcode: `890${String(Date.now()).slice(-10)}`,
            category: "medicine",
            unit,
            costPrice: cost,
            sellingPrice: mrp,
            stockQty: 0,
            isPharmacyItem: true,
          });
          existingProduct = mapBackendProduct(prodCreate.data.data);
        }

        const batchRes = await apiClient.post("/batches", {
          productId: existingProduct._id || existingProduct.id,
          batchNumber: batchNo,
          expiryDate,
          quantity: qty,
          costPrice: cost,
          sellingPrice: mrp,
        });

        await fetchFromBackend();
        return mapBackendBatch(batchRes.data.data);
      } catch (err) {
        if (err?.response?.status === 401) {
          clearAuthSession();
        } else {
          console.warn("Falling back to local batch add:", err.message);
        }
      }
    }

    const newBatch = {
      id: `bat-${Date.now()}`,
      batchNumber: batchNo,
      medicineName: medName,
      genericName: batchInput.genericName?.trim() || "General Formulation",
      supplier: batchInput.supplier?.trim() || "Direct Supplier",
      mfgDate: batchInput.mfgDate || "2026-01-15",
      expiryDate,
      costPrice: cost,
      mrp,
      stockQty: qty,
      unit,
      branch: activeBranch,
    };

    setBatches((prev) => [newBatch, ...prev]);

    setProducts((prev) => {
      const idx = prev.findIndex(
        (p) => p.name.trim().toLowerCase() === medName.toLowerCase()
      );
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          stock: updated[idx].stock + qty,
          batch: batchNo,
          expiry: expiryDate,
          costPrice: cost > 0 ? cost : updated[idx].costPrice,
          price: mrp > 0 ? mrp : updated[idx].price,
        };
        return updated;
      }

      const generatedBarcode = `890${String(Date.now()).slice(-10)}`;
      return [
        {
          id: `prd-${Date.now()}`,
          barcode: generatedBarcode,
          name: medName,
          category: "Pharmacy",
          generic: batchInput.genericName?.trim() || "General Formulation",
          batch: batchNo,
          expiry: expiryDate,
          costPrice: cost,
          price: mrp,
          stock: qty,
          unit,
          reorderLevel: 10,
        },
        ...prev,
      ];
    });

    return newBatch;
  };

  const dispenseBatchStock = (batchId, qtyToPick = 1) => {
    const targetBatch = batches.find((b) => b.id === batchId);
    if (!targetBatch || targetBatch.stockQty <= 0) return null;

    const actualPick = Math.min(targetBatch.stockQty, Math.max(1, qtyToPick));
    const nextBatchQty = Math.max(0, targetBatch.stockQty - actualPick);

    setBatches((prev) =>
      prev.map((b) => (b.id === batchId ? { ...b, stockQty: nextBatchQty } : b))
    );

    setProducts((prev) =>
      prev.map((p) => {
        const sameName =
          p.name.trim().toLowerCase() ===
          targetBatch.medicineName.trim().toLowerCase();
        const sameBatch = p.batch === targetBatch.batchNumber;
        if (!sameName && !sameBatch) return p;
        return {
          ...p,
          stock: Math.max(0, p.stock - actualPick),
        };
      })
    );

    return {
      batch: targetBatch,
      pickedQty: actualPick,
      remainingQty: nextBatchQty,
    };
  };

  const deleteBatchFromStore = (batchId) => {
    setBatches((prev) => prev.filter((b) => b.id !== batchId));
  };

  const addCustomerToStore = ({ name, phone, segment, openingDue, openingPoints }) => {
    const dueVal = Math.max(0, Number(openingDue) || 0);
    const ptsVal = Math.max(0, parseInt(openingPoints, 10) || 0);

    const created = {
      id: `cus-${Date.now()}`,
      name: name.trim(),
      phone: phone?.trim() || "No phone provided",
      segment: segment || "Retail & Grocery",
      tier: computeTier(ptsVal),
      points: ptsVal,
      totalSpend: dueVal,
      dueBalance: dueVal,
      lastVisit: new Date().toISOString().slice(0, 10),
    };

    setCustomers((prev) => [created, ...prev]);
    return created;
  };

  const collectCustomerDue = (customerId, amountOrFull) => {
    let resultInfo = null;

    setCustomers((prev) =>
      prev.map((cus) => {
        if (cus.id !== customerId || cus.dueBalance <= 0) return cus;

        const payAmt =
          amountOrFull === "FULL"
            ? cus.dueBalance
            : Math.max(0, Math.min(Number(amountOrFull) || 0, cus.dueBalance));

        if (payAmt <= 0) return cus;

        const remainingDue = Math.max(
          0,
          Number((cus.dueBalance - payAmt).toFixed(2))
        );
        const earnedPts = Math.round(payAmt * 2);
        const nextPoints = cus.points + earnedPts;

        resultInfo = {
          customerName: cus.name,
          paidAmount: payAmt,
          earnedPts,
          remainingDue,
        };

        return {
          ...cus,
          dueBalance: remainingDue,
          points: nextPoints,
          tier: computeTier(nextPoints),
          lastVisit: new Date().toISOString().slice(0, 10),
        };
      })
    );

    return resultInfo;
  };

  const redeemCustomerPoints = (customerId) => {
    let message = "";

    setCustomers((prev) =>
      prev.map((cus) => {
        if (cus.id !== customerId) return cus;
        if (cus.points < 100) {
          message = `At least 100 loyalty points are required for ${cus.name} to redeem a $5.00 credit.`;
          return cus;
        }

        const nextPoints = cus.points - 100;
        const creditApplied = Math.min(5.0, cus.dueBalance);
        const nextDue = Math.max(
          0,
          Number((cus.dueBalance - creditApplied).toFixed(2))
        );

        message = `Redeemed 100 pts for ${cus.name} (${formatUSD(
          creditApplied > 0 ? creditApplied : 5.0
        )} loyalty reward applied).`;

        return {
          ...cus,
          points: nextPoints,
          dueBalance: nextDue,
          tier: computeTier(nextPoints),
        };
      })
    );

    return message;
  };

  const deleteCustomerFromStore = (customerId) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
  };

  const completeSaleTransaction = async ({
    cartItems,
    discount,
    paymentMethod,
    customerId,
    customerNameFallback,
  }) => {
    const subtotal = cartItems.reduce((acc, row) => acc + row.price * row.qty, 0);
    const totalCost = cartItems.reduce(
      (acc, row) => acc + row.costPrice * row.qty,
      0
    );
    const validDiscount = Math.max(0, Math.min(Number(discount) || 0, subtotal));
    const grandTotal = Math.max(0, subtotal - validDiscount);
    const netProfit = grandTotal - totalCost;
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;

    const matchedCustomer = customers.find((c) => c.id === customerId);
    const resolvedCustomerName = matchedCustomer
      ? matchedCustomer.name
      : customerNameFallback?.trim() || "Walk-in Customer";

    const methodMap = {
      Cash: "cash",
      Card: "card",
      "Mobile Banking": "mobile_banking",
      "Due / Credit": "due",
    };

    if (getStoredToken()) {
      try {
        const apiRes = await apiClient.post("/pos/checkout", {
          items: cartItems.map((item) => ({
            productId: item._id || item.id,
            quantity: item.qty,
            unitPrice: item.price,
          })),
          discountAmount: validDiscount,
          taxAmount: 0,
          paidAmount: paymentMethod === "Due / Credit" ? 0 : grandTotal,
          paymentMethod: methodMap[paymentMethod] || "cash",
          customerName: resolvedCustomerName,
          customerPhone: matchedCustomer?.phone || "",
        });

        await fetchFromBackend();
        return mapBackendSale(apiRes.data.data);
      } catch (err) {
        if (err?.response?.status === 401) {
          clearAuthSession();
        } else {
          console.warn("Checkout API failed, falling back to local:", err.message);
        }
      }
    }

    setProducts((prev) =>
      prev.map((prod) => {
        const bought = cartItems.find((c) => c.id === prod.id);
        if (!bought) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - bought.qty),
        };
      })
    );

    setBatches((prev) => {
      const nextBatches = prev.map((b) => ({ ...b }));

      cartItems.forEach((bought) => {
        if (bought.category !== "Pharmacy") return;

        let remainingToDeduct = bought.qty;
        const candidateIndices = nextBatches
          .map((b, idx) => ({ b, idx }))
          .filter(
            ({ b }) =>
              b.medicineName.trim().toLowerCase() ===
                bought.name.trim().toLowerCase() && b.stockQty > 0
          )
          .sort(
            (a, b) => getDaysRemaining(a.b.expiryDate) - getDaysRemaining(b.b.expiryDate)
          );

        for (const { idx } of candidateIndices) {
          if (remainingToDeduct <= 0) break;
          const take = Math.min(nextBatches[idx].stockQty, remainingToDeduct);
          nextBatches[idx].stockQty -= take;
          remainingToDeduct -= take;
        }
      });

      return nextBatches;
    });

    const earnedPoints = Math.round(grandTotal * 2);
    const isDueSale = paymentMethod === "Due / Credit";

    if (matchedCustomer) {
      setCustomers((prev) =>
        prev.map((cus) => {
          if (cus.id !== matchedCustomer.id) return cus;
          const nextPoints = cus.points + earnedPoints;
          const nextDue = isDueSale
            ? Number((cus.dueBalance + grandTotal).toFixed(2))
            : cus.dueBalance;
          const nextSpend = Number((cus.totalSpend + grandTotal).toFixed(2));

          return {
            ...cus,
            points: nextPoints,
            tier: computeTier(nextPoints),
            dueBalance: nextDue,
            totalSpend: nextSpend,
            lastVisit: new Date().toISOString().slice(0, 10),
          };
        })
      );
    }

    const receiptPayload = {
      invoiceNumber,
      createdAt: new Date().toLocaleString(),
      customerId: matchedCustomer?.id || null,
      customerName: resolvedCustomerName,
      paymentMethod,
      branch: activeBranch,
      staffRole: activeRole,
      earnedPoints,
      isDueSale,
      items: cartItems.map((item) => ({
        ...item,
        lineTotal: item.price * item.qty,
        lineProfit: (item.price - item.costPrice) * item.qty,
      })),
      subtotal,
      discount: validDiscount,
      grandTotal,
      netProfit,
    };

    setSales((prev) => [receiptPayload, ...prev]);
    return receiptPayload;
  };

  const resetDemoStore = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProducts(defaultCatalog);
    setBatches(defaultBatches);
    setCustomers(defaultCustomers);
    setSales([]);
    setBranches(defaultBranches);
    setActiveBranch("Main Store");
    setActiveRole("Admin");
    if (getStoredToken()) {
      fetchFromBackend();
    }
  };

  const value = {
    products,
    batches,
    customers,
    sales,
    branches,
    activeBranch,
    setActiveBranch,
    activeRole,
    setActiveRole,
    rolePermissions,
    canAccessTab,
    authToken,
    authUser,
    loginToBackend,
    logoutFromBackend,
    isBackendConnected,
    refreshStore: fetchFromBackend,
    addBatchToStore,
    dispenseBatchStock,
    deleteBatchFromStore,
    addCustomerToStore,
    collectCustomerDue,
    redeemCustomerPoints,
    deleteCustomerFromStore,
    completeSaleTransaction,
    resetDemoStore,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}