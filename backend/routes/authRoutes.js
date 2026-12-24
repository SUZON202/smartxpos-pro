import express from "express";
import { login, register, demoLogin, me } from "../controllers/authController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", login);
router.post("/demo-login", demoLogin);

// প্রথম অ্যাডমিন/ইউজার সেটআপ বা লগইন করা Admin/Manager-এর জন্য
router.post("/register", verifyToken, authorizeRoles("Admin", "Manager"), register);
router.get("/me", verifyToken, me);

export default router;