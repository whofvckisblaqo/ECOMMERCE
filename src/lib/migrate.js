import { getDB } from "@/lib/db";

let migrated = false;

export async function migrate() {
  if (migrated) return;

  const db = await getDB();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price INT NOT NULL,
      image TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(255) PRIMARY KEY,
      customer_name VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(255) NOT NULL,
      customer_address TEXT NOT NULL,
      customer_city VARCHAR(255) NOT NULL,
      items JSON NOT NULL,
      total INT NOT NULL,
      payment_method VARCHAR(255) NOT NULL,
      status VARCHAR(255) DEFAULT 'Processing',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(255),
      address TEXT,
      city VARCHAR(255),
      country VARCHAR(255),
      date_of_birth VARCHAR(255),
      bio TEXT,
      avatar LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add new columns if they don't exist yet (for existing databases)
  try {
    await db.execute("ALTER TABLE users ADD COLUMN country VARCHAR(255)");
  } catch {}
  try {
    await db.execute("ALTER TABLE users ADD COLUMN date_of_birth VARCHAR(255)");
  } catch {}

  migrated = true;
  console.log("✅ Tables ready");
}