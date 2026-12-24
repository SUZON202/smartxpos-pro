import express from "express";
import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/posController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/checkout", verifyToken, authorizeRoles("Admin", "Manager", "Cashier", "Staff"), createSale);
router.get("/sales", verifyToken, authorizeRoles("Admin", "Manager", "Cashier"), getSales);
router.get("/sales/:id", verifyToken, authorizeRoles("Admin", "Manager", "Cashier"), getSaleById);

export default router;