// MongoDB is schema-less — no migration needed
// Collections are created automatically when first document is inserted
export async function migrate() {
  // No-op for MongoDB
  return true;
}