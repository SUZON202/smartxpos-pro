import jwt from "jsonwebtoken";
import User from "../models/User.js";

const ALLOWED_ROLES = ["Admin", "Manager", "Cashier", "Staff"];

function signToken(user) {
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "7d";

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      storeId: user.storeId,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password, role, storeId } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const resolvedStoreId =
      req.user?.storeId || String(storeId || "main-store").trim();

    const isAdminCreator = req.user?.role === "Admin";
    const requestedRole =
      isAdminCreator && ALLOWED_ROLES.includes(role) ? role : "Staff";

    const existing = await User.findOne({
      storeId: resolvedStoreId,
      email: normalizedEmail,
    });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "User already exists in this store" });
    }

    const user = await User.create({
      name: (name || normalizedEmail.split("@")[0]).trim(),
      email: normalizedEmail,
      password,
      role: requestedRole,
      storeId: resolvedStoreId,
      isActive: true,
    });

    const token = signToken(user);
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
    });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Registration failed" });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({
      email: normalizedEmail,
      isActive: { $ne: false },
    }).select("+password");

    if (!user || typeof user.comparePassword !== "function") {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = signToken(user);
    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Login failed" });
  }
};

// POST /api/auth/demo-login (Production-এ ডিফল্টভাবে বন্ধ)
export const demoLogin = async (req, res) => {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.DEMO_LOGIN_ENABLED !== "true"
  ) {
    return res
      .status(403)
      .json({ success: false, message: "Demo login is disabled" });
  }

  const demoEmail = (process.env.DEMO_ADMIN_EMAIL || "").trim().toLowerCase();
  const demoPassword = process.env.DEMO_ADMIN_PASSWORD || "";
  if (!demoEmail || !demoPassword) {
    return res
      .status(403)
      .json({ success: false, message: "Demo credentials are not configured" });
  }

  req.body = { email: demoEmail, password: demoPassword };
  return login(req, res);
};

// GET /api/auth/me
export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    return res.status(200).json({ success: true, user });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch profile" });
  }
};