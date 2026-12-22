export const collections = ['users', 'products', 'batches', 'sales', 'customers', 'branches'];

export const indexes = [
  { collection: 'products', keys: { branchId: 1, sku: 1 }, unique: true },
  { collection: 'batches', keys: { productId: 1, expiryDate: 1 } },
  { collection: 'customers', keys: { phone: 1, dueBalance: -1 } }
];

export async function ensureIndexes(db) {
  await db.collection('products').createIndex({ branchId: 1, sku: 1 }, { unique: true });
  await db.collection('batches').createIndex({ productId: 1, expiryDate: 1 });
  await db.collection('customers').createIndex({ phone: 1, dueBalance: -1 });
}
