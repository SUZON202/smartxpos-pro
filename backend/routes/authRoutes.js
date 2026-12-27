import express from "express";
import { login, register, demoLogin, me } from "../controllers/authController.js";
import { verifyToken, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", login);
router.post("/demo-login", demoLogin);

// শুধু authenticated Admin নতুন ইউজার/স্টাফ অ্যাকাউন্ট তৈরি করতে পারবে
router.post("/register", verifyToken, authorizeRoles("Admin"), register);
router.get("/me", verifyToken, me);

export default router;