import mongoose from "mongoose";
import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Batch from "../models/Batch.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const generateInvoiceNumber = () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `INV-${datePart}-${randomPart}`;
};

const ALLOWED_PAYMENT_METHODS = new Set(["cash", "card", "mobile_banking", "mixed", "due"]);

// @desc    Create a new POS sale / checkout (scoped to storeId)
// @route   POST /api/pos/checkout
export const createSale = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    const {
      items = [],
      discountAmount = 0,
      taxAmount = 0,
      paidAmount = 0,
      paymentMethod = "cash",
      customerName = "",
      customerPhone = "",
      notes = "",
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "Cart items are required to complete a sale",
      });
    }

    let calculatedSubtotal = 0;
    const processedItems = [];

    for (const item of items) {
      if (!item?.productId || !isValidObjectId(item.productId)) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: "Invalid productId in cart",
        });
      }

      const product = await Product.findOne({ _id: item.productId, storeId }).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      const qty = Number(item.quantity ?? 1);
      if (!Number.isFinite(qty) || qty <= 0) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${product.name}`,
        });
      }

      if (product.stockQty < qty) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name} (Available: ${product.stockQty})`,
        });
      }

      let batchDoc = null;
      if (item.batchId) {
        if (!isValidObjectId(item.batchId)) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).json({ success: false, message: "Invalid batchId" });
        }

        batchDoc = await Batch.findOne({ _id: item.batchId, storeId }).session(session);
        if (!batchDoc) {
          await session.abortTransaction();
          session.endSession();
          return res.status(404).json({
            success: false,
            message: `Batch not found for ${product.name}`,
          });
        }
        if (batchDoc.product.toString() !== product._id.toString()) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).json({
            success: false,
            message: `Batch ${batchDoc.batchNumber} does not belong to ${product.name}`,
          });
        }
        if (batchDoc.expiryDate && new Date(batchDoc.expiryDate) < new Date()) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).json({
            success: false,
            message: `Batch ${batchDoc.batchNumber} for ${product.name} is expired`,
          });
        }
        if (batchDoc.quantity < qty) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).json({
            success: false,
            message: `Insufficient batch stock for ${product.name} (Batch: ${batchDoc.batchNumber})`,
          });
        }
      }

      // Server-authoritative unit price (never trust arbitrary client override unless positive number)
      const rawUnitPrice = item.unitPrice !== undefined ? Number(item.unitPrice) : product.sellingPrice;
      const unitPrice = Number.isFinite(rawUnitPrice) && rawUnitPrice >= 0 ? rawUnitPrice : product.sellingPrice;
      const itemDiscount = Math.max(0, Number(item.discount || 0));
      const lineTotal = Math.max(0, unitPrice * qty - itemDiscount);

      calculatedSubtotal += lineTotal;

      processedItems.push({
        product: product._id,
        batch: batchDoc ? batchDoc._id : undefined,
        batchNumber: batchDoc ? batchDoc.batchNumber : undefined,
        name: product.name,
        quantity: qty,
        unitPrice,
        discount: itemDiscount,
        subtotal: lineTotal,
      });

      product.stockQty -= qty;
      await product.save({ session });

      if (batchDoc) {
        batchDoc.quantity -= qty;
        if (batchDoc.quantity <= 0) {
          batchDoc.quantity = 0;
          batchDoc.status = "depleted";
        }
        await batchDoc.save({ session });
      }
    }

    const cleanDiscount = Math.max(0, Number(discountAmount || 0));
    const cleanTax = Math.max(0, Number(taxAmount || 0));
    const grandTotal = Math.max(0, calculatedSubtotal - cleanDiscount + cleanTax);
    const cleanPaid = Math.max(0, Number(paidAmount || 0));
    const dueAmount = Math.max(0, grandTotal - cleanPaid);
    const saleStatus = dueAmount > 0 ? "partial" : "completed";
    const safePaymentMethod = ALLOWED_PAYMENT_METHODS.has(paymentMethod) ? paymentMethod : "cash";

    const [sale] = await Sale.create(
      [
        {
          storeId,
          invoiceNumber: generateInvoiceNumber(),
          items: processedItems,
          subtotal: calculatedSubtotal,
          discountAmount: cleanDiscount,
          taxAmount: cleanTax,
          grandTotal,
          paidAmount: cleanPaid,
          dueAmount,
          paymentMethod: safePaymentMethod,
          status: saleStatus,
          customerName: String(customerName || "").trim(),
          customerPhone: String(customerPhone || "").trim(),
          notes: String(notes || "").trim(),
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    return next(error);
  }
};

// @desc    Get all sales / invoices scoped to storeId
// @route   GET /api/pos/sales
export const getSales = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    const sales = await Sale.find({ storeId }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get single sale by ID scoped to storeId
// @route   GET /api/pos/sales/:id
export const getSaleById = async (req, res, next) => {
  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      return res.status(403).json({ success: false, message: "Missing store scope" });
    }

    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid sale ID" });
    }

    const sale = await Sale.findOne({ _id: req.params.id, storeId });
    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Sale record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    return next(error);
  }
};