import mongoose from "mongoose";

export function attachStoreScope(req, res, next) {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const headerStoreId = req.headers["x-store-id"];
  const queryStoreId = req.query?.storeId;
  const bodyStoreId = req.body?.storeId;
  const requestedStoreId = headerStoreId || queryStoreId || bodyStoreId;

  const userStoreId = user.storeId ? String(user.storeId) : null;
  const isSuperAdmin = user.role === "SuperAdmin";

  if (!isSuperAdmin && !userStoreId) {
    return res.status(403).json({ message: "Store scope missing for user" });
  }

  if (requestedStoreId && !mongoose.Types.ObjectId.isValid(String(requestedStoreId))) {
    return res.status(400).json({ message: "Invalid storeId" });
  }

  if (!isSuperAdmin && requestedStoreId && String(requestedStoreId) !== userStoreId) {
    return res.status(403).json({ message: "Cross-store access denied" });
  }

  req.storeId = isSuperAdmin && requestedStoreId ? String(requestedStoreId) : userStoreId;
  next();
}