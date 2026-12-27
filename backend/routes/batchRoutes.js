import express from "express";
import { createBatch, getBatches } from "../controllers/batchController.js";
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