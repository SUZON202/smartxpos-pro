import { useEffect, useState } from 'react';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import AppRouter from './routes/AppRouter';
import DashboardLayout from './layouts/DashboardLayout';
import { CurrencyProvider } from './context/CurrencyContext';
import Home from './pages/Home';
import About from './pages/About';
import FeaturesPlans from './pages/FeaturesPlans';
import FaqHelp from './pages/FaqHelp';
import Contact from './pages/Contact';
import Dashboard from './pages/Dashboard';
import POSCounter from './pages/POSCounter';
import Products from './pages/Products';
import BatchesExpiry from './pages/BatchesExpiry';
import CustomersDue from './pages/CustomersDue';
import OperationsHub from './pages/OperationsHub';
import ReceiptModal from './components/ReceiptModal';
import WhatsAppSupportButton from './components/WhatsAppSupportButton';
import ProductWalkthroughModal from './components/ProductWalkthroughModal';
import { initialProducts, recentSales } from './data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER || '8801700000000';

const STORAGE_KEYS = {
  PRODUCTS: 'smartpos_products_v1',
  SALES: 'smartpos_sales_v1',
  MODE: 'smartpos_mode_v1',
  BATCHES: 'smartpos_batches_v1',
  CUSTOMERS: 'smartpos_customers_v1',
  SETTINGS: 'smartpos_store_settings_v1',
};

const defaultBatches = [
  {
    id: 'bat-101',
    batchNumber: 'CT-05',
    medicineName: 'Cetirizine 10mg Tablet',
    genericName: 'Cetirizine HCl',
    supplier: 'MedCore Pharma',
    mfgDate: '2025-06-28',
    expiryDate: '2026-12-28',
    costPrice: 2.2,
    mrp: 5.0,
    stockQty: 18,
    unit: 'Strip',
  },
  {
    id: 'bat-102',
    batchNumber: 'AM-89',
    medicineName: 'Amoxicillin 500mg Capsule',
    genericName: 'Amoxicillin',
    supplier: 'Apex BioLabs',
    mfgDate: '2025-07-19',
    expiryDate: '2027-01-19',
    costPrice: 6.5,
    mrp: 12.0,
    stockQty: 32,
    unit: 'Strip',
  },
  {
    id: 'bat-103',
    batchNumber: 'AZ-31',
    medicineName: 'Azithromycin 250mg Tab',
    genericName: 'Azithromycin',
    supplier: 'GlobalRx Supply',
    mfgDate: '2025-08-10',
    expiryDate: '2027-02-10',
    costPrice: 9.0,
    mrp: 16.5,
    stockQty: 14,
    unit: 'Strip',
  },
  {
    id: 'bat-104',
    batchNumber: 'OM-12',
    medicineName: 'Omeprazole 20mg DR',
    genericName: 'Omeprazole',
    supplier: 'MedCore Pharma',
    mfgDate: '2025-11-10',
    expiryDate: '2027-05-10',
    costPrice: 4.0,
    mrp: 8.5,
    stockQty: 90,
    unit: 'Strip',
  },
  {
    id: 'bat-105',
    batchNumber: 'MT-77',
    medicineName: 'Metformin 500mg ER',
    genericName: 'Metformin Hydrochloride',
    supplier: 'CareWell Distributors',
    mfgDate: '2025-12-01',
    expiryDate: '2027-11-20',
    costPrice: 3.1,
    mrp: 6.5,
    stockQty: 55,
    unit: 'Box',
  },
];

const defaultCustomers = [
  {
    id: 'cus-101',
    name: 'Liam Anderson',
    phone: '+1 (415) 890-2314',
    segment: 'Pharmacy & Wellness',
    tier: 'Gold',
    points: 420,
    totalSpend: 1480.0,
    dueBalance: 65.0,
    lastVisit: '2026-12-05',
  },
  {
    id: 'cus-102',
    name: 'Sophia Martinez',
    phone: '+1 (312) 640-7789',
    segment: 'Retail & Grocery',
    tier: 'Silver',
    points: 215,
    totalSpend: 860.5,
    dueBalance: 120.0,
    lastVisit: '2026-12-06',
  },
  {
    id: 'cus-103',
    name: 'Noah Wilson',
    phone: '+1 (646) 309-5512',
    segment: 'All-in-One Regular',
    tier: 'Gold',
    points: 590,
    totalSpend: 2140.0,
    dueBalance: 0.0,
    lastVisit: '2026-12-07',
  },
  {
    id: 'cus-104',
    name: 'Olivia Taylor',
    phone: '+1 (206) 712-9043',
    segment: 'Pharmacy Refill',
    tier: 'Bronze',
    points: 95,
    totalSpend: 340.0,
    dueBalance: 42.5,
    lastVisit: '2026-12-02',
  },
];

const computeTier = (points) => {
  if (points >= 400) return 'Gold';
  if (points >= 180) return 'Silver';
  return 'Bronze';
};

const toSafeNum = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

const isMongoObjectId = (val) =>
  typeof val === 'string' && /^[a-f\d]{24}$/i.test(val);

const mapMongoProduct = (p) => ({
  id: p._id,
  _id: p._id,
  barcode: p.barcode || p.sku || '',
  sku: p.sku || '',
  name: p.name,
  category: p.isPharmacyItem ? 'Pharmacy' : p.category || 'Retail',
  generic: p.category || 'General',
  batch: 'BATCH-LIVE',
  expiry: null,
  costPrice: toSafeNum(p.costPrice, 0),
  price: toSafeNum(p.sellingPrice, 0),
  stock: toSafeNum(p.stockQty, 0),
  unit: p.unit || 'pcs',
  reorderLevel: toSafeNum(p.lowStockAlert, 10),
  isPharmacyItem: Boolean(p.isPharmacyItem),
});

const mapMongoBatch = (b) => ({
  id: b._id,
  _id: b._id,
  productId: typeof b.product === 'object' ? b.product?._id : b.product,
  batchNumber: b.batchNumber,
  medicineName: typeof b.product === 'object' ? b.product?.name : 'Medicine',
  genericName: typeof b.product === 'object' ? b.product?.category : 'Medicine',
  supplier: 'MongoDB Live',
  mfgDate: b.manufactureDate ? b.manufactureDate.slice(0, 10) : '2026-01-01',
  expiryDate: b.expiryDate ? b.expiryDate.slice(0, 10) : '',
  costPrice: toSafeNum(b.costPrice, 0),
  mrp: toSafeNum(b.sellingPrice, 0),
  stockQty: toSafeNum(b.quantity, 0),
  unit: 'pcs',
  status: b.status || 'active',
});

const mapMongoSale = (s) => ({
  id: s._id,
  _id: s._id,
  invoiceNo: s.invoiceNumber,
  invoiceNumber: s.invoiceNumber,
  date: s.createdAt ? s.createdAt.slice(0, 10) : '',
  createdAt: s.createdAt ? new Date(s.createdAt).toLocaleString() : '',
  customer: s.customerName || 'Walk-in Customer',
  customerName: s.customerName || 'Walk-in Customer',
  paymentMethod: s.paymentMethod || 'cash',
  items: Array.isArray(s.items)
    ? s.items.map((item) => ({
        ...item,
        qty: toSafeNum(item.quantity, 0),
        price: toSafeNum(item.unitPrice, 0),
        lineTotal: toSafeNum(item.subtotal, 0),
      }))
    : [],
  subtotal: toSafeNum(s.subtotal, 0),
  discount: toSafeNum(s.discountAmount, 0),
  total: toSafeNum(s.grandTotal, 0),
  grandTotal: toSafeNum(s.grandTotal, 0),
  paid: toSafeNum(s.paidAmount, 0),
  due: toSafeNum(s.dueAmount, 0),
  profit: 0,
  netProfit: 0,
});

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const [storeMode, setStoreMode] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.MODE) || 'all';
  });

  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [sales, setSales] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SALES);
      return saved ? JSON.parse(saved) : recentSales;
    } catch {
      return recentSales;
    }
  });

  const [batches, setBatches] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BATCHES);
      return saved ? JSON.parse(saved) : defaultBatches;
    } catch {
      return defaultBatches;
    }
  });

  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return saved ? JSON.parse(saved) : defaultCustomers;
    } catch {
      return defaultCustomers;
    }
  });

  const [activeReceipt, setActiveReceipt] = useState(null);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  const syncFromMongoBackend = async () => {
    try {
      const [prodRes, batchRes, salesRes] = await Promise.all([
        axios.get(`${API_BASE}/products`),
        axios.get(`${API_BASE}/batches`),
        axios.get(`${API_BASE}/pos/sales`),
      ]);

      if (prodRes.data?.success && Array.isArray(prodRes.data.data)) {
        const mongoProds = prodRes.data.data.map(mapMongoProduct);
        setProducts((prev) => {
          const nonMongoLocal = prev.filter((item) => !isMongoObjectId(item.id));
          return [...mongoProds, ...nonMongoLocal];
        });
      }

      if (batchRes.data?.success && Array.isArray(batchRes.data.data)) {
        const mongoBatches = batchRes.data.data.map(mapMongoBatch);
        setBatches((prev) => {
          const nonMongoLocal = prev.filter((item) => !isMongoObjectId(item.id));
          return [...mongoBatches, ...nonMongoLocal];
        });
      }

      if (salesRes.data?.success && Array.isArray(salesRes.data.data)) {
        const mongoSales = salesRes.data.data.map(mapMongoSale);
        setSales((prev) => {
          const nonMongoLocal = prev.filter((item) => !isMongoObjectId(item.id));
          return [...mongoSales, ...nonMongoLocal];
        });
      }
    } catch (err) {
      console.warn('MongoDB backend sync skipped:', err.message);
    }
  };

  useEffect(() => {
    syncFromMongoBackend();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MODE, storeMode);
  }, [storeMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
    } catch {
      // ignore storage quota errors
    }
  }, [sales]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches));
    } catch {
      // ignore storage quota errors
    }
  }, [batches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    } catch {
      // ignore storage quota errors
    }
  }, [customers]);

  // Complete POS Sale -> Sync Backend MongoDB + Sales + Products Stock + FEFO Batches + Customer Due & Loyalty
  const handleCompleteSale = async (saleRecord, cartItemsOrUpdatedProducts) => {
    const grandTotal = toSafeNum(saleRecord?.grandTotal ?? saleRecord?.total, 0);
    const discount = toSafeNum(saleRecord?.discount, 0);
    const isDueSale = saleRecord?.paymentMethod === 'Due / Credit';
    const due = isDueSale ? grandTotal : 0;
    const paid = isDueSale ? 0 : grandTotal;

    const soldItems = Array.isArray(saleRecord?.items)
      ? saleRecord.items
      : Array.isArray(cartItemsOrUpdatedProducts)
      ? cartItemsOrUpdatedProducts
      : [];

    // Send checkout to MongoDB backend if cart items have valid Mongo ObjectIds
    const backendReadyItems = soldItems
      .map((item) => {
        const candidateId = item._id || item.productId || item.id;
        return isMongoObjectId(candidateId)
          ? {
              productId: candidateId,
              quantity: Math.max(1, parseInt(item.qty ?? item.quantity ?? 1, 10) || 1),
              unitPrice: toSafeNum(item.price ?? item.unitPrice, 0),
            }
          : null;
      })
      .filter(Boolean);

    let backendInvoiceNo = null;
    if (backendReadyItems.length > 0) {
      const paymentMap = {
        Cash: 'cash',
        Card: 'card',
        'Mobile Wallet': 'mobile_banking',
        'Mobile Banking': 'mobile_banking',
        'Due / Credit': 'due',
      };

      try {
        const checkoutRes = await axios.post(`${API_BASE}/pos/checkout`, {
          items: backendReadyItems,
          discountAmount: discount,
          taxAmount: 0,
          paidAmount: paid,
          paymentMethod: paymentMap[saleRecord?.paymentMethod] || 'cash',
          customerName:
            saleRecord?.customerName || saleRecord?.customer || 'Walk-in Customer',
        });

        if (checkoutRes.data?.success && checkoutRes.data?.data) {
          backendInvoiceNo = checkoutRes.data.data.invoiceNumber;
          await syncFromMongoBackend();
          toast.success(
            `Saved to MongoDB: ${backendInvoiceNo || saleRecord?.invoiceNumber}`
          );
        }
      } catch (err) {
        console.warn('Backend checkout failed, keeping local sale:', err.message);
      }
    }

    const finalInvoice =
      backendInvoiceNo || saleRecord?.invoiceNo || saleRecord?.invoiceNumber || saleRecord?.id;

    const normalizedSaleRecord = {
      ...saleRecord,
      id: finalInvoice,
      invoiceNo: finalInvoice,
      invoiceNumber: finalInvoice,
      customer: saleRecord?.customer || saleRecord?.customerName || 'Walk-in Customer',
      total: grandTotal,
      grandTotal,
      discount,
      paid,
      due,
      mode:
        saleRecord?.mode ||
        (storeMode === 'pharmacy' || storeMode === 'retail' ? storeMode : 'all'),
    };

    if (!backendInvoiceNo) {
      setSales((prev) => [normalizedSaleRecord, ...prev]);
    }

    // 1. Update Product Catalog Stock
    if (Array.isArray(cartItemsOrUpdatedProducts)) {
      const looksLikeUpdatedProducts = cartItemsOrUpdatedProducts.some(
        (item) => item && typeof item.stock === 'number' && !('qty' in item)
      );

      if (looksLikeUpdatedProducts) {
        setProducts(cartItemsOrUpdatedProducts);
      } else {
        setProducts((prevProducts) =>
          prevProducts.map((product) => {
            const bought = cartItemsOrUpdatedProducts.find((c) => c.id === product.id);
            if (!bought) return product;
            return {
              ...product,
              stock: Math.max(0, toSafeNum(product.stock, 0) - toSafeNum(bought.qty, 0)),
            };
          })
        );
      }
    } else if (soldItems.length > 0) {
      setProducts((prevProducts) =>
        prevProducts.map((product) => {
          const bought = soldItems.find((c) => c.id === product.id);
          if (!bought) return product;
          return {
            ...product,
            stock: Math.max(0, toSafeNum(product.stock, 0) - toSafeNum(bought.qty, 0)),
          };
        })
      );
    }

    // 2. Deduct Pharmacy Batches using FEFO (Earliest Expiry Date First)
    if (soldItems.length > 0) {
      setBatches((prevBatches) => {
        const nextBatches = prevBatches.map((b) => ({ ...b }));

        soldItems.forEach((bought) => {
          const qtyNeeded = toSafeNum(bought.qty, 0);
          if (qtyNeeded <= 0) return;

          let remaining = qtyNeeded;
          const matchingIndices = nextBatches
            .map((b, idx) => ({ b, idx }))
            .filter(
              ({ b }) =>
                b.stockQty > 0 &&
                (b.medicineName.trim().toLowerCase() ===
                  (bought.name || '').trim().toLowerCase() ||
                  (bought.batch && b.batchNumber === bought.batch))
            )
            .sort(
              (a, b) =>
                new Date(a.b.expiryDate).getTime() -
                new Date(b.b.expiryDate).getTime()
            );

          for (const { idx } of matchingIndices) {
            if (remaining <= 0) break;
            const take = Math.min(nextBatches[idx].stockQty, remaining);
            nextBatches[idx].stockQty -= take;
            remaining -= take;
          }
        });

        return nextBatches;
      });
    }

    // 3. Sync Customer Due Balance & Loyalty Points
    const earnedPoints = Math.round(grandTotal * 2);

    if (saleRecord?.customerId || saleRecord?.customerName) {
      setCustomers((prevCustomers) =>
        prevCustomers.map((cus) => {
          const isMatch = saleRecord.customerId
            ? cus.id === saleRecord.customerId
            : cus.name.trim().toLowerCase() ===
              (saleRecord.customerName || '').trim().toLowerCase();

          if (!isMatch) return cus;

          const nextPoints = toSafeNum(cus.points, 0) + earnedPoints;
          const nextDue = isDueSale
            ? Number((toSafeNum(cus.dueBalance, 0) + grandTotal).toFixed(2))
            : toSafeNum(cus.dueBalance, 0);
          const nextSpend = Number(
            (toSafeNum(cus.totalSpend, 0) + grandTotal).toFixed(2)
          );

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

    setActiveReceipt(normalizedSaleRecord);
  };

  // Batches Handlers (Synced with Products & MongoDB)
  const handleAddBatch = async (newBatch) => {
    setBatches((prev) => [newBatch, ...prev]);

    setProducts((prev) => {
      const idx = prev.findIndex(
        (p) =>
          p.name.trim().toLowerCase() ===
          newBatch.medicineName.trim().toLowerCase()
      );
      if (idx !== -1) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          stock: toSafeNum(updated[idx].stock, 0) + toSafeNum(newBatch.stockQty, 0),
          batch: newBatch.batchNumber,
          expiry: newBatch.expiryDate,
          costPrice:
            toSafeNum(newBatch.costPrice, 0) > 0
              ? toSafeNum(newBatch.costPrice, 0)
              : updated[idx].costPrice,
          price:
            toSafeNum(newBatch.mrp, 0) > 0
              ? toSafeNum(newBatch.mrp, 0)
              : updated[idx].price,
        };
        return updated;
      }

      return [
        {
          id: `prd-${Date.now()}`,
          barcode: `890${String(Date.now()).slice(-10)}`,
          name: newBatch.medicineName,
          category: 'Pharmacy',
          generic: newBatch.genericName || 'General Formulation',
          batch: newBatch.batchNumber,
          expiry: newBatch.expiryDate,
          costPrice: toSafeNum(newBatch.costPrice, 0),
          price: toSafeNum(newBatch.mrp, 0),
          stock: toSafeNum(newBatch.stockQty, 0),
          unit: newBatch.unit || 'Strip',
          reorderLevel: 10,
        },
        ...prev,
      ];
    });

    try {
      const matchedProduct = products.find(
        (p) =>
          isMongoObjectId(p._id || p.id) &&
          p.name.trim().toLowerCase() === newBatch.medicineName.trim().toLowerCase()
      );
      if (matchedProduct) {
        await axios.post(`${API_BASE}/batches`, {
          productId: matchedProduct._id || matchedProduct.id,
          batchNumber: newBatch.batchNumber,
          expiryDate: newBatch.expiryDate || '2027-12-31',
          quantity: toSafeNum(newBatch.stockQty, 1),
          costPrice: toSafeNum(newBatch.costPrice, 0),
          sellingPrice: toSafeNum(newBatch.mrp, 0),
        });
        await syncFromMongoBackend();
      }
    } catch (err) {
      console.warn('Backend batch save skipped:', err.message);
    }
  };

  const handleDispenseBatch = (batchId, qtyToPick = 1) => {
    const target = batches.find((b) => b.id === batchId);
    if (!target || target.stockQty <= 0) return;

    const picked = Math.min(target.stockQty, qtyToPick);

    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? { ...b, stockQty: Math.max(0, b.stockQty - picked) }
          : b
      )
    );

    setProducts((prev) =>
      prev.map((p) => {
        const sameMed =
          p.name.trim().toLowerCase() ===
            target.medicineName.trim().toLowerCase() ||
          p.batch === target.batchNumber;
        if (!sameMed) return p;
        return {
          ...p,
          stock: Math.max(0, toSafeNum(p.stock, 0) - picked),
        };
      })
    );
  };

  const handleDeleteBatch = (batchId) => {
    setBatches((prev) => prev.filter((b) => b.id !== batchId));
  };

  // Customer Handlers
  const handleAddCustomer = (newCustomer) => {
    setCustomers((prev) => [newCustomer, ...prev]);
  };

  const handleCollectCustomerDue = (customerId, payAmt) => {
    setCustomers((prev) =>
      prev.map((cus) => {
        if (cus.id !== customerId || cus.dueBalance <= 0) return cus;
        const safePay = Math.max(0, Math.min(toSafeNum(payAmt, 0), cus.dueBalance));
        if (safePay <= 0) return cus;

        const remainingDue = Math.max(
          0,
          Number((cus.dueBalance - safePay).toFixed(2))
        );
        const earnedPts = Math.round(safePay * 2);
        const nextPoints = toSafeNum(cus.points, 0) + earnedPts;

        return {
          ...cus,
          dueBalance: remainingDue,
          points: nextPoints,
          tier: computeTier(nextPoints),
          lastVisit: new Date().toISOString().slice(0, 10),
        };
      })
    );
  };

  const handleRedeemCustomerPoints = (customerId) => {
    setCustomers((prev) =>
      prev.map((cus) => {
        if (cus.id !== customerId || cus.points < 100) return cus;
        const nextPoints = cus.points - 100;
        const creditApplied = Math.min(5.0, toSafeNum(cus.dueBalance, 0));
        const nextDue = Math.max(
          0,
          Number((toSafeNum(cus.dueBalance, 0) - creditApplied).toFixed(2))
        );

        return {
          ...cus,
          points: nextPoints,
          dueBalance: nextDue,
          tier: computeTier(nextPoints),
        };
      })
    );
  };

  const handleDeleteCustomer = (customerId) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
  };

  // Existing Product & Purchase Handlers
  const handleAddProduct = async (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);

    try {
      const isPharm =
        newProduct.isPharmacyItem === true ||
        String(newProduct.category || '').toLowerCase() === 'pharmacy' ||
        String(newProduct.category || '').toLowerCase() === 'medicine';

      const createdRes = await axios.post(`${API_BASE}/products`, {
        name: newProduct.name,
        sku: newProduct.sku || `SKU-${Date.now().toString().slice(-6)}`,
        barcode: newProduct.barcode || `890${String(Date.now()).slice(-10)}`,
        category: isPharm ? 'medicine' : newProduct.category || 'retail',
        unit: newProduct.unit || 'pcs',
        costPrice: toSafeNum(newProduct.costPrice, 0),
        sellingPrice: toSafeNum(newProduct.price ?? newProduct.sellingPrice, 0),
        stockQty: toSafeNum(newProduct.stock ?? newProduct.stockQty, 0),
        lowStockAlert: toSafeNum(newProduct.reorderLevel, 10),
        isPharmacyItem: isPharm,
      });

      if (createdRes.data?.success && createdRes.data?.data) {
        await syncFromMongoBackend();
      }
    } catch (err) {
      console.warn('Backend product save skipped:', err.message);
    }
  };

  const handleAdjustStock = (productId, delta) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const nextStock = Math.max(0, toSafeNum(item.stock, 0) + toSafeNum(delta, 0));
        toast.success(`${item.name} stock updated: ${nextStock} ${item.unit}`);
        return { ...item, stock: nextStock };
      })
    );
  };

  const handleTransferStock = (transferRecord) => {
    if (!transferRecord) return;
    setProducts((prev) =>
      prev.map((item) => {
        const isTarget =
          (transferRecord.sku && item.sku === transferRecord.sku) ||
          item.name === transferRecord.productName;
        if (!isTarget) return item;
        const nextStock = Math.max(
          0,
          toSafeNum(item.stock, 0) - toSafeNum(transferRecord.qty, 0)
        );
        return { ...item, stock: nextStock };
      })
    );
    toast.success(
      `Transferred ${transferRecord.qty} ${transferRecord.unit} (${transferRecord.fromBranch} → ${transferRecord.toBranch})`
    );
  };

  const handleReceivePurchase = (productId, qtyAdded, newCostPrice) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        return {
          ...item,
          stock: toSafeNum(item.stock, 0) + toSafeNum(qtyAdded, 0),
          costPrice: toSafeNum(newCostPrice, item.costPrice),
        };
      })
    );
  };

  const handleResetDemoState = () => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore storage errors
      }
    });
    setStoreMode('all');
    setProducts(initialProducts);
    setSales(recentSales);
    setBatches(defaultBatches);
    setCustomers(defaultCustomers);
    syncFromMongoBackend();
    toast.success('Demo data reset to clean initial state.');
  };

  return (
    <CurrencyProvider defaultCurrency="USD" bdtRate={120}>
      <AppRouter>
        <Toaster position="top-right" />
        <DashboardLayout
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onSelectTab={setActiveTab}
          storeMode={storeMode}
          setStoreMode={setStoreMode}
          onChangeStoreMode={setStoreMode}
          siteName="SmartxPOS Pro"
          siteLogo=""
          onOpenAdminDemo={() => setActiveTab('pos')}
          onOpenWalkthrough={() => setWalkthroughOpen(true)}
          onResetDemo={handleResetDemoState}
        >
          {activeTab === 'home' && (
            <Home
              onNavigate={setActiveTab}
              onChangeMode={setStoreMode}
              onOpenAdminDemo={() => setActiveTab('pos')}
              storeMode={storeMode}
              siteName="SmartxPOS Pro"
              siteLogo=""
            />
          )}

          {activeTab === 'about' && (
            <About
              onNavigate={setActiveTab}
              storeMode={storeMode}
              siteName="SmartxPOS Pro"
            />
          )}

          {activeTab === 'features' && (
            <FeaturesPlans onNavigate={setActiveTab} />
          )}

          {activeTab === 'faq' && <FaqHelp />}

          {activeTab === 'contact' && <Contact />}

          {activeTab === 'dashboard' && (
            <Dashboard
              products={products}
              sales={sales}
              batches={batches}
              customers={customers}
              storeMode={storeMode}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'pos' && (
            <POSCounter
              products={products}
              customers={customers}
              storeMode={storeMode}
              onCompleteSale={handleCompleteSale}
              onSaleCompleted={handleCompleteSale}
            />
          )}

          {activeTab === 'products' && (
            <Products
              products={products}
              storeMode={storeMode}
              onAddProduct={handleAddProduct}
              onAdjustStock={handleAdjustStock}
              onTransferStock={handleTransferStock}
            />
          )}

          {activeTab === 'batches' && (
            <BatchesExpiry
              products={products}
              batches={batches}
              storeMode={storeMode}
              onAddBatch={handleAddBatch}
              onDispenseBatch={handleDispenseBatch}
              onDeleteBatch={handleDeleteBatch}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersDue
              customers={customers}
              storeMode={storeMode}
              onAddCustomer={handleAddCustomer}
              onCollectDue={handleCollectCustomerDue}
              onRedeemPoints={handleRedeemCustomerPoints}
              onDeleteCustomer={handleDeleteCustomer}
            />
          )}

          {['purchases', 'reports', 'settings'].includes(activeTab) && (
            <OperationsHub
              activeTab={activeTab}
              products={products}
              sales={sales}
              customers={customers}
              batches={batches}
              storeMode={storeMode}
              onReceivePurchase={handleReceivePurchase}
              onResetDemo={handleResetDemoState}
            />
          )}
        </DashboardLayout>

        <ReceiptModal
          receipt={activeReceipt}
          onClose={() => setActiveReceipt(null)}
        />

        <ProductWalkthroughModal
          isOpen={walkthroughOpen}
          onClose={() => setWalkthroughOpen(false)}
          onSelectTab={setActiveTab}
        />

        <WhatsAppSupportButton phoneNumber={WHATSAPP_NUMBER} />
      </AppRouter>
    </CurrencyProvider>
  );
}