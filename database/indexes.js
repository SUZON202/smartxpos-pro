import mongoose from "mongoose";

export async function ensureIndexes(db = mongoose.connection.db) {
  if (!db) return;

  await Promise.all([
    db.collection("products").createIndex({ sku: 1 }, { unique: true, sparse: true }),
    db.collection("batches").createIndex({ productId: 1, expiryDate: 1 }),
    db.collection("sales").createIndex({ createdAt: -1 }),
    db.collection("customers").createIndex({ phone: 1 }, { sparse: true }),
  ]);
}