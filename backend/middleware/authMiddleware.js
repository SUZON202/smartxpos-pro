import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    if (process.env.ALLOW_DEMO_FALLBACK === "true") {
      req.user = { role: "admin", storeId: req.headers["x-store-id"] || "default" };
      return next();
    }
    return res.status(401).json({ message: "Unauthorized: missing token" });
  }

  try {
    const secret = process.env.JWT_SECRET || "dev-secret-change-in-prod";
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Unauthorized: invalid token" });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }
    return next();
  };
}