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
  .get(verifyToken, authorizeRoles("Admin", "Manager", "Cashier", "Staff"), getProducts)
  .post(verifyToken, authorizeRoles("Admin", "Manager", "Cashier"), createProduct);

router
  .route("/:id")
  .get(verifyToken, authorizeRoles("Admin", "Manager", "Cashier", "Staff"), getProductById)
  .put(verifyToken, authorizeRoles("Admin", "Manager", "Cashier"), updateProduct)
  .delete(verifyToken, authorizeRoles("Admin", "Manager"), deleteProduct);

export default router;