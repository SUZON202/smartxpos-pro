import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    storeId: {
      type: String,
      required: [true, "Store ID is required"],
      trim: true,
      index: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product reference is required"],
      index: true,
    },
    batchNumber: {
      type: String,
      required: [true, "Batch number is required"],
      trim: true,
    },
    manufactureDate: {
      type: Date,
    },
    expiryDate: {
      type: Date,
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, "Batch quantity is required"],
      min: 0,
    },
    costPrice: {
      type: Number,
      min: 0,
    },
    sellingPrice: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: ["active", "expired", "depleted"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate batch numbers for the same product within a store
batchSchema.index({ storeId: 1, product: 1, batchNumber: 1 }, { unique: true });

// Optimize FEFO (First Expired, First Out) queries per store
batchSchema.index({ storeId: 1, product: 1, status: 1, expiryDate: 1 });

// Auto-update status based on quantity and expiryDate when saving
batchSchema.pre("save", function (next) {
  if (this.quantity <= 0) {
    this.status = "depleted";
  } else if (this.expiryDate && this.expiryDate < new Date()) {
    this.status = "expired";
  } else {
    this.status = "active";
  }
  next();
});

const Batch = mongoose.model("Batch", batchSchema);

export default Batch;