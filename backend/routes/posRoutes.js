import express from "express";
import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/posController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

const attachStoreScope = (req, _res, next) => {
  if (req.user?.storeId) {
    req.storeId = req.user.storeId;
    if (req.method === "GET" && !req.query.storeId) {
      req.query.storeId = req.user.storeId;
    }
    if (req.method === "POST" && req.body && !req.body.storeId) {
      req.body.storeId = req.user.storeId;
    }
  }
  next();
};

router.post(
  "/checkout",
  verifyToken,
  authorizeRoles("Admin", "Manager", "Cashier"),
  attachStoreScope,
  createSale
);
router.get(
  "/sales",
  verifyToken,
  authorizeRoles("Admin", "Manager", "Cashier"),
  attachStoreScope,
  getSales
);
router.get(
  "/sales/:id",
  verifyToken,
  authorizeRoles("Admin", "Manager", "Cashier"),
  attachStoreScope,
  getSaleById
);

export default router;