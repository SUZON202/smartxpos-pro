import express from "express";
import { createBatch, getBatches } from "../controllers/batchController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(verifyToken, authorizeRoles("Admin", "Manager", "Cashier", "Staff"), getBatches)
  .post(verifyToken, authorizeRoles("Admin", "Manager"), createBatch);

export default router;