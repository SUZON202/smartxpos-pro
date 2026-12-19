import Batch from "../models/Batch.js";
import Product from "../models/Product.js";

// @desc    Add a new batch to a product & increase stock
// @route   POST /api/batches
export const createBatch = async (req, res, next) => {
  try {
    const {
      productId,
      batchNumber,
      manufactureDate,
      expiryDate,
      quantity,
      costPrice,
      sellingPrice,
      status,
    } = req.body;

    if (!productId || !batchNumber || !expiryDate || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "productId, batchNumber, expiryDate, and quantity are required",
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const qty = Number(quantity);
    if (Number.isNaN(qty) || qty <= 0) {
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

    const computedStatus =
      status || (parsedExpiry < new Date() ? "expired" : "active");

    const batch = await Batch.create({
      product: product._id,
      batchNumber,
      manufactureDate,
      expiryDate: parsedExpiry,
      quantity: qty,
      costPrice: costPrice ?? product.costPrice,
      sellingPrice: sellingPrice ?? product.sellingPrice,
      status: computedStatus,
    });

    await Product.findByIdAndUpdate(product._id, {
      $inc: { stockQty: qty },
    });

    res.status(201).json({
      success: true,
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all batches (optional filter by productId, status, or expiringWithinDays)
// @route   GET /api/batches
export const getBatches = async (req, res, next) => {
  try {
    const { productId, status, expiringWithinDays } = req.query;
    const filter = {};

    if (productId) {
      filter.product = productId;
    }

    if (status) {
      filter.status = status;
    }

    if (expiringWithinDays) {
      const days = Number(expiringWithinDays);
      if (!Number.isNaN(days) && days > 0) {
        const now = new Date();
        const futureDate = new Date();
        futureDate.setDate(now.getDate() + days);
        filter.expiryDate = { $gte: now, $lte: futureDate };
      }
    }

    const batches = await Batch.find(filter)
      .populate("product", "name sku barcode category isPharmacyItem")
      .sort({ expiryDate: 1 });

    res.status(200).json({
      success: true,
      count: batches.length,
      data: batches,
    });
  } catch (error) {
    next(error);
  }
};