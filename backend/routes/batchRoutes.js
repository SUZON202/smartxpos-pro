import express from "express";
import { createBatch, getBatches } from "../controllers/batchController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";
import { attachStoreScope } from "../middleware/storeScopeMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(
    verifyToken,
    authorizeRoles("Admin", "Manager", "Cashier", "Staff"),
    attachStoreScope,
    getBatches
  )
  .post(
    verifyToken,
    authorizeRoles("Admin", "Manager"),
    attachStoreScope,
    createBatch
  );

export default router;