import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../backend/models/User.js";
import Product from "../backend/models/Product.js";
import Batch from "../backend/models/Batch.js";

dotenv.config({ path: "./backend/.env" });

export const sampleProducts = [
  {
    sku: "MED-NAPA-500",
    barcode: "8901234567801",
    name: "Napa 500mg",
    category: "medicine",
    mode: "pharmacy",
    unit: "Strip",
    costPrice: 8,
    sellingPrice: 12,
    stockQty: 150,
    lowStockAlert: 25,
    isPharmacyItem: true,
    storeId: "main-store",
  },
  {
    sku: "RET-DOVE-100",
    barcode: "8901234567802",
    name: "Dove Beauty Bar 100g",
    category: "personal-care",
    mode: "retail",
    unit: "Piece",
    costPrice: 90,
    sellingPrice: 120,
    stockQty: 40,
    lowStockAlert: 10,
    isPharmacyItem: false,
    storeId: "main-store",
  },
];

export async function runSeed(uri = process.env.MONGO_URI || process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error("MONGO_URI is missing");
  }

  await mongoose.connect(uri);
  const storeId = process.env.SEED_STORE_ID || "main-store";

  const seedUsers = [
    {
      name: "Store Admin",
      email: (process.env.SEED_ADMIN_EMAIL || "admin@smartxpos.local").toLowerCase(),
      password: process.env.SEED_ADMIN_PASSWORD || "LocalAdmin#2026",
      role: "Admin",
      storeId,
    },
    {
      name: "Counter Staff",
      email: (process.env.SEED_STAFF_EMAIL || "staff@smartxpos.local").toLowerCase(),
      password: process.env.SEED_STAFF_PASSWORD || "LocalStaff#2026",
      role: "Staff",
      storeId,
    },
  ];

  for (const u of seedUsers) {
    const exists = await User.findOne({ storeId: u.storeId, email: u.email });
    if (!exists) {
      await User.create({ ...u, isActive: true });
    }
  }

  for (const item of sampleProducts) {
    const prod = await Product.findOneAndUpdate(
      { storeId: item.storeId, sku: item.sku },
      { $setOnInsert: item },
      { upsert: true, new: true }
    );

    if (prod.isPharmacyItem) {
      await Batch.findOneAndUpdate(
        { storeId: item.storeId, product: prod._id, batchNumber: "BATCH-LIVE" },
        {
          $setOnInsert: {
            storeId: item.storeId,
            product: prod._id,
            batchNumber: "BATCH-LIVE",
            expiryDate: new Date("2027-12-31"),
            quantity: item.stockQty,
            costPrice: item.costPrice,
            sellingPrice: item.sellingPrice,
            status: "active",
          },
        },
        { upsert: true }
      );
    }
  }

  await mongoose.disconnect();
}

const isDirectRun = process.argv[1]?.endsWith("seed.js");
if (isDirectRun) {
  runSeed().catch((err) => {
    console.error("Seed error:", err.message);
    process.exit(1);
  });
}