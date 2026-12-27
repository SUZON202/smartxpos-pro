import express from "express";
import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/posController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";
import { attachStoreScope } from "../middleware/storeScopeMiddleware.js";

const router = express.Router();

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