import express from "express";
import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/posController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/checkout", verifyToken, authorizeRoles("admin", "cashier"), createSale);
router.get("/sales", verifyToken, authorizeRoles("admin", "cashier"), getSales);
router.get("/sales/:id", verifyToken, authorizeRoles("admin", "cashier"), getSaleById);

export default router;