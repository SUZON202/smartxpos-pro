import express from "express";
import { createBatch, getBatches } from "../controllers/batchController.js";

const router = express.Router();

router.route("/").get(getBatches).post(createBatch);

export default router;