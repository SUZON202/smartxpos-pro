import express from "express";
import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/posController.js";

const router = express.Router();

router.post("/checkout", createSale);
router.get("/sales", getSales);
router.get("/sales/:id", getSaleById);

export default router;