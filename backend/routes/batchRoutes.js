import express from "express";
import { createBatch, getBatches } from "../controllers/batchController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(verifyToken, authorizeRoles("admin", "cashier"), getBatches)
  .post(verifyToken, authorizeRoles("admin", "cashier"), createBatch);

export default router;