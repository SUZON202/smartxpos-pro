import mongoose from "mongoose";
import Product from "../models/Product.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Allow-list for mass-assignment protection
const pickProductFields = (body = {}) => {
  const allowed = {};
  if (body.name !== undefined) allowed.name = String(body.name).trim();
  if (body.sku !== undefined) allowed.sku = String(body.sku).trim().toUpperCase();
  if (body.barcode !== undefined) allowed.barcode = String(body.barcode).trim();
  if (body.category !== undefined) allowed.category = String(body.category).trim();
  if (body.unit !== undefined) allowed.unit = String(body.unit).trim();
  if (body.costPrice !== undefined) allowed.costPrice = Math.max(0, Number(body.costPrice));
  if (body.sellingPrice !== undefined) allowed.sellingPrice = Math.max(0, Number(body.sellingPrice));
  if (body.stockQty !== undefined) allowed.stockQty = Math.max(0, Number(body.stockQty));
  if (body.lowStockAlert !== undefined) allowed.lowStockAlert = Math.max(0, Number(body.lowStockAlert));
  if (body.isPharmacyItem !== undefined) allowed.isPharmacyItem = Boolean(body.isPharmacyItem);
  if (body.requiresPrescription !== undefined) {
    allowed.requiresPrescription = Boolean(body.requiresPrescription);
  }
  if (body.isActive !== undefined) allowed.isActive = Boolean(body.isActive);
  return allowed;
};

// @desc    Create a new product (scoped to storeId)
// @route   POST /api/products
export const createProduct = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    const payload = pickProductFields(req.body);
    if (payload.isPharmacyItem === false) {
      payload.requiresPrescription = false;
    }

    const product = await Product.create({
      ...payload,
      storeId,
    });

    return res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get all products scoped to storeId
// @route   GET /api/products
export const getProducts = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    const { search, category, isPharmacyItem, activeOnly } = req.query;
    const filter = { storeId };

    if (activeOnly === "true") {
      filter.isActive = true;
    }

    if (category && category !== "all") {
      filter.category = String(category);
    }

    if (isPharmacyItem === "true" || isPharmacyItem === "false") {
      filter.isPharmacyItem = isPharmacyItem === "true";
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ name: regex }, { sku: regex }, { barcode: regex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get single product by ID scoped to storeId
// @route   GET /api/products/:id
export const getProductById = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne({ _id: req.params.id, storeId });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Update product by ID scoped to storeId
// @route   PUT /api/products/:id
export const updateProduct = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const updateData = pickProductFields(req.body);
    if (updateData.isPharmacyItem === false) {
      updateData.requiresPrescription = false;
    }

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, storeId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete product by ID scoped to storeId
// @route   DELETE /api/products/:id
export const deleteProduct = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOneAndDelete({ _id: req.params.id, storeId });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};