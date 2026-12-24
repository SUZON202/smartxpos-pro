import mongoose from "mongoose";

export async function ensureIndexes(db = mongoose.connection.db) {
  if (!db) return;

  await Promise.all([
    // Users: store-scoped unique email + role lookup
    db.collection("users").createIndex(
      { storeId: 1, email: 1 },
      { unique: true, sparse: true, name: "uniq_users_store_email" }
    ),
    db.collection("users").createIndex(
      { storeId: 1, role: 1 },
      { name: "idx_users_store_role" }
    ),

    // Products: store-scoped unique SKU + barcode/name search
    db.collection("products").createIndex(
      { storeId: 1, sku: 1 },
      { unique: true, sparse: true, name: "uniq_products_store_sku" }
    ),
    db.collection("products").createIndex(
      { storeId: 1, barcode: 1 },
      { sparse: true, name: "idx_products_store_barcode" }
    ),

    // Batches: FEFO expiry sorting (Batch মডেলে 'product' থাকলে 'productId' বদলে 'product' করুন)
    db.collection("batches").createIndex(
      { storeId: 1, product: 1, expiryDate: 1 },
      { name: "idx_batches_store_product_expiry" }
    ),

    // Sales: invoice uniqueness + recent sales history
    db.collection("sales").createIndex(
      { storeId: 1, invoiceNumber: 1 },
      { unique: true, sparse: true, name: "uniq_sales_store_invoice" }
    ),
    db.collection("sales").createIndex(
      { storeId: 1, createdAt: -1 },
      { name: "idx_sales_store_created_desc" }
    ),

    // Customers: store-scoped phone lookup
    db.collection("customers").createIndex(
      { storeId: 1, phone: 1 },
      { sparse: true, name: "idx_customers_store_phone" }
    ),
  ]);
}