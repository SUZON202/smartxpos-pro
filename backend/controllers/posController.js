import mongoose from "mongoose";
import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Batch from "../models/Batch.js";

const generateInvoiceNumber = () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `INV-${datePart}-${randomPart}`;
};

// @desc    Create a new POS sale / checkout
// @route   POST /api/pos/checkout
export const createSale = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      items = [],
      discountAmount = 0,
      taxAmount = 0,
      paidAmount = 0,
      paymentMethod = "cash",
      customerName = "",
      customerPhone = "",
      notes = "",
    } = req.body;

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
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      const qty = Number(item.quantity || 1);
      if (Number.isNaN(qty) || qty <= 0) {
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
        batchDoc = await Batch.findById(item.batchId).session(session);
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

      const unitPrice = Number(item.unitPrice ?? product.sellingPrice);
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

    const [sale] = await Sale.create(
      [
        {
          invoiceNumber: generateInvoiceNumber(),
          items: processedItems,
          subtotal: calculatedSubtotal,
          discountAmount: cleanDiscount,
          taxAmount: cleanTax,
          grandTotal,
          paidAmount: cleanPaid,
          dueAmount,
          paymentMethod,
          status: saleStatus,
          customerName,
          customerPhone,
          notes,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

// @desc    Get all sales / invoices
// @route   GET /api/pos/sales
export const getSales = async (req, res, next) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single sale by ID
// @route   GET /api/pos/sales/:id
export const getSaleById = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) {
      return res.status(404).json({
        success: false,
        message: "Sale record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};