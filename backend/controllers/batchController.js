import mongoose from "mongoose";
import Batch from "../models/Batch.js";
import Product from "../models/Product.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Add a new batch to a product & increase stock (scoped to storeId)
// @route   POST /api/batches
export const createBatch = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    const {
      productId,
      batchNumber,
      manufactureDate,
      expiryDate,
      quantity,
      costPrice,
      sellingPrice,
      status,
    } = req.body || {};

    if (!productId || !batchNumber || !expiryDate || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "productId, batchNumber, expiryDate, and quantity are required",
      });
    }

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: "Invalid productId" });
    }

    const product = await Product.findOne({ _id: productId, storeId });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than 0",
      });
    }

    const parsedExpiry = new Date(expiryDate);
    if (Number.isNaN(parsedExpiry.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid expiryDate",
      });
    }

    const allowedStatuses = new Set(["active", "expired", "depleted"]);
    const safeStatus =
      status && allowedStatuses.has(status)
        ? status
        : parsedExpiry < new Date()
        ? "expired"
        : "active";

    const batch = await Batch.create({
      storeId,
      product: product._id,
      batchNumber: String(batchNumber).trim(),
      manufactureDate: manufactureDate ? new Date(manufactureDate) : undefined,
      expiryDate: parsedExpiry,
      quantity: qty,
      costPrice: costPrice !== undefined ? Math.max(0, Number(costPrice)) : product.costPrice,
      sellingPrice:
        sellingPrice !== undefined ? Math.max(0, Number(sellingPrice)) : product.sellingPrice,
      status: safeStatus,
    });

    await Product.findOneAndUpdate(
      { _id: product._id, storeId },
      { $inc: { stockQty: qty } }
    );

    return res.status(201).json({
      success: true,
      data: batch,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get all batches scoped to storeId
// @route   GET /api/batches
export const getBatches = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    const { productId, status, expiringWithinDays } = req.query;
    const filter = { storeId };

    if (productId) {
      if (!isValidObjectId(productId)) {
        return res.status(400).json({ success: false, message: "Invalid productId" });
      }
      filter.product = productId;
    }

    if (status && ["active", "expired", "depleted"].includes(String(status))) {
      filter.status = String(status);
    }

    if (expiringWithinDays) {
      const days = Number(expiringWithinDays);
      if (Number.isFinite(days) && days > 0) {
        const now = new Date();
        const futureDate = new Date();
        futureDate.setDate(now.getDate() + days);
        filter.expiryDate = { $gte: now, $lte: futureDate };
      }
    }

    const batches = await Batch.find(filter)
      .populate("product", "name sku barcode category isPharmacyItem")
      .sort({ expiryDate: 1 });

    return res.status(200).json({
      success: true,
      count: batches.length,
      data: batches,
    });
  } catch (error) {
    return next(error);
  }
};