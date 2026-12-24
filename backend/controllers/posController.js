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

async function abortAndEnd(session) {
  try {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
  } finally {
    session.endSession();
  }
}

// @desc    Create a new POS sale / checkout (scoped to storeId)
// @route   POST /api/pos/checkout
export const createSale = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const storeId = req.user?.storeId;
    if (!storeId) {
      await abortAndEnd(session);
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
      await abortAndEnd(session);
      return res.status(400).json({
        success: false,
        message: "Cart items are required to complete a sale",
      });
    }

    let calculatedSubtotal = 0;
    const processedItems = [];

    for (const item of items) {
      if (!item?.productId || !isValidObjectId(item.productId)) {
        await abortAndEnd(session);
        return res.status(400).json({
          success: false,
          message: "Invalid productId in cart",
        });
      }

      const qty = Number(item.quantity ?? 1);
      if (!Number.isFinite(qty) || qty <= 0) {
        await abortAndEnd(session);
        return res.status(400).json({
          success: false,
          message: "Invalid quantity in cart",
        });
      }

      const existingProduct = await Product.findOne({ _id: item.productId, storeId }).session(session);
      if (!existingProduct) {
        await abortAndEnd(session);
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      let batchDoc = null;
      if (item.batchId) {
        if (!isValidObjectId(item.batchId)) {
          await abortAndEnd(session);
          return res.status(400).json({ success: false, message: "Invalid batchId" });
        }

        batchDoc = await Batch.findOne({ _id: item.batchId, storeId }).session(session);
        if (!batchDoc) {
          await abortAndEnd(session);
          return res.status(404).json({
            success: false,
            message: `Batch not found for ${existingProduct.name}`,
          });
        }
        if (batchDoc.product.toString() !== existingProduct._id.toString()) {
          await abortAndEnd(session);
          return res.status(400).json({
            success: false,
            message: `Batch ${batchDoc.batchNumber} does not belong to ${existingProduct.name}`,
          });
        }
        if (batchDoc.expiryDate && new Date(batchDoc.expiryDate) < new Date()) {
          await abortAndEnd(session);
          return res.status(400).json({
            success: false,
            message: `Batch ${batchDoc.batchNumber} for ${existingProduct.name} is expired`,
          });
        }

        const updatedBatch = await Batch.findOneAndUpdate(
          {
            _id: batchDoc._id,
            storeId,
            quantity: { $gte: qty },
          },
          [
            {
              $set: {
                quantity: { $subtract: ["$quantity", qty] },
                status: {
                  $cond: [{ $lte: [{ $subtract: ["$quantity", qty] }, 0] }, "depleted", "$status"],
                },
              },
            },
          ],
          { new: true, session }
        );

        if (!updatedBatch) {
          await abortAndEnd(session);
          return res.status(409).json({
            success: false,
            message: `Insufficient batch stock for ${existingProduct.name} (Batch: ${batchDoc.batchNumber})`,
          });
        }
      }

      // Atomic stock decrement inside transaction (prevents race condition / negative stock)
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: existingProduct._id,
          storeId,
          stockQty: { $gte: qty },
        },
        {
          $inc: { stockQty: -qty },
        },
        { new: true, session }
      );

      if (!updatedProduct) {
        await abortAndEnd(session);
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for ${existingProduct.name}`,
        });
      }

      const rawUnitPrice =
        item.unitPrice !== undefined ? Number(item.unitPrice) : updatedProduct.sellingPrice;
      const unitPrice =
        Number.isFinite(rawUnitPrice) && rawUnitPrice >= 0
          ? rawUnitPrice
          : updatedProduct.sellingPrice;
      const itemDiscount = Math.max(0, Number(item.discount || 0));
      const lineTotal = Math.max(0, unitPrice * qty - itemDiscount);

      calculatedSubtotal += lineTotal;

      processedItems.push({
        product: updatedProduct._id,
        batch: batchDoc ? batchDoc._id : undefined,
        batchNumber: batchDoc ? batchDoc.batchNumber : undefined,
        name: updatedProduct.name,
        quantity: qty,
        unitPrice,
        discount: itemDiscount,
        subtotal: lineTotal,
      });
    }

    const cleanDiscount = Math.max(0, Number(discountAmount || 0));
    const cleanTax = Math.max(0, Number(taxAmount || 0));
    const grandTotal = Math.max(0, calculatedSubtotal - cleanDiscount + cleanTax);
    const cleanPaid = Math.max(0, Number(paidAmount || 0));
    const dueAmount = Math.max(0, grandTotal - cleanPaid);
    const saleStatus = dueAmount > 0 ? "partial" : "completed";
    const safePaymentMethod = ALLOWED_PAYMENT_METHODS.has(paymentMethod) ? paymentMethod : "cash";

    let sale;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        [sale] = await Sale.create(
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
        break;
      } catch (err) {
        if (err?.code === 11000 && attempt < 2) {
          continue;
        }
        throw err;
      }
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    await abortAndEnd(session);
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