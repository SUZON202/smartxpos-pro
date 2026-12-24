import jwt from "jsonwebtoken";

const DEMO_USERS = [
  {
    id: "admin-1",
    email: process.env.DEMO_ADMIN_EMAIL || "admin@smartxpos.local",
    password: process.env.DEMO_ADMIN_PASSWORD || "Admin@12345",
    role: "admin",
    storeId: process.env.DEFAULT_STORE_ID || "store-main",
  },
  {
    id: "staff-1",
    email: process.env.DEMO_STAFF_EMAIL || "staff@smartxpos.local",
    password: process.env.DEMO_STAFF_PASSWORD || "Staff@12345",
    role: "staff",
    storeId: process.env.DEFAULT_STORE_ID || "store-main",
  },
];

export async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: "JWT_SECRET is not configured" });
    }

    const user = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        storeId: user.storeId,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Authentication failed" });
  }
}