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

const attachStoreScope = (req, _res, next) => {
  if (req.user?.storeId) {
    req.storeId = req.user.storeId;
    if (req.method === "GET" && !req.query.storeId) {
      req.query.storeId = req.user.storeId;
    }
    if ((req.method === "POST" || req.method === "PUT") && req.body && !req.body.storeId) {
      req.body.storeId = req.user.storeId;
    }
  }
  next();
};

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