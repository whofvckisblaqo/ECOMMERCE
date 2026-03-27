import { getDB } from "@/lib/db";
import { migrate } from "@/lib/migrate";
import { NextResponse } from "next/server";

// ✅ GET all products
export async function GET() {
  try {
    await migrate();
    const db = await getDB();

    const [rows] = await db.execute(
      "SELECT * FROM products ORDER BY created_at DESC"
    );

    return NextResponse.json({ products: rows });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ✅ CREATE new product
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, price, image, description } = body;

    const db = await getDB();
    const id = crypto.randomUUID();

    await db.execute(
      "INSERT INTO products (id, name, price, image, description) VALUES (?, ?, ?, ?, ?)",
      [id, name, price, image, description]
    );

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ✅ UPDATE product
export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, name, price, image, description } = body;

    // 🚨 Validate required fields
    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const db = await getDB();

    const [result] = await db.execute(
      "UPDATE products SET name = ?, price = ?, image = ?, description = ? WHERE id = ?",
      [name, price, image, description, id]
    );

    // 🚨 Check if product exists
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/products error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}