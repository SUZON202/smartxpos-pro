import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(verifyToken, getProducts)
  .post(verifyToken, authorizeRoles("admin", "cashier"), createProduct);

router
  .route("/:id")
  .get(verifyToken, getProductById)
  .put(verifyToken, authorizeRoles("admin", "cashier"), updateProduct)
  .delete(verifyToken, authorizeRoles("admin"), deleteProduct);

export default router;