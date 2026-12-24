import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    storeId: {
      type: String,
      required: [true, "Store ID is required"],
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      trim: true,
      uppercase: true,
    },
    barcode: {
      type: String,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      index: true,
    },
    unit: {
      type: String,
      default: "pcs",
      trim: true,
    },
    costPrice: {
      type: Number,
      required: [true, "Cost price is required"],
      min: 0,
    },
    sellingPrice: {
      type: Number,
      required: [true, "Selling price is required"],
      min: 0,
    },
    stockQty: {
      type: Number,
      default: 0,
      min: 0,
    },
    lowStockAlert: {
      type: Number,
      default: 10,
      min: 0,
    },
    isPharmacyItem: {
      type: Boolean,
      default: false,
    },
    requiresPrescription: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique SKU per store
productSchema.index({ storeId: 1, sku: 1 }, { unique: true });

productSchema.pre("save", function (next) {
  if (!this.isPharmacyItem && this.requiresPrescription) {
    this.requiresPrescription = false;
  }
  next();
});

const Product = mongoose.model("Product", productSchema);

export default Product;