import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";
import { attachStoreScope } from "../middleware/storeScopeMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(
    verifyToken,
    authorizeRoles("Admin", "Manager", "Cashier", "Staff"),
    attachStoreScope,
    getProducts
  )
  .post(
    verifyToken,
    authorizeRoles("Admin", "Manager"),
    attachStoreScope,
    createProduct
  );

router
  .route("/:id")
  .get(
    verifyToken,
    authorizeRoles("Admin", "Manager", "Cashier", "Staff"),
    attachStoreScope,
    getProductById
  )
  .put(
    verifyToken,
    authorizeRoles("Admin", "Manager"),
    attachStoreScope,
    updateProduct
  )
  .delete(
    verifyToken,
    authorizeRoles("Admin", "Manager"),
    attachStoreScope,
    deleteProduct
  );

export default router;