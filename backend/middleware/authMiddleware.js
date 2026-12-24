import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized: missing token" });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: "Server configuration error: JWT_SECRET missing" });
  }

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    const subjectId = decoded?.sub || decoded?.id;
    const storeId = decoded?.storeId;
    const role = decoded?.role;

    if (!subjectId) {
      return res.status(401).json({ message: "Unauthorized: invalid token subject" });
    }

    if (!role) {
      return res.status(401).json({ message: "Unauthorized: missing token role" });
    }

    if (!storeId) {
      return res.status(403).json({ message: "Forbidden: missing store scope" });
    }

    req.user = {
      id: String(subjectId),
      role: String(role),
      storeId: String(storeId),
    };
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