import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PUT(request, { params }) {
  try {
    // FIX: params must be awaited in Next.js 15/16
    const { id } = await params;
    
    const body = await request.json();
    const { name, price, image, description } = body;
    const db = await getDB();

    // 1. Check if the product exists before updating
    const [rows] = await db.execute("SELECT id FROM products WHERE id = ?", [id]);
    
    if (rows.length === 0) {
      return NextResponse.json(
        { error: `Product with ID ${id} not found in database.` }, 
        { status: 404 }
      );
    }

    // 2. Perform the update
    await db.execute(
      "UPDATE products SET name=?, price=?, image=?, description=? WHERE id=?",
      [name, price, image, description, id]
    );

    return NextResponse.json({ success: true, message: "Updated successfully" });
  } catch (error) {
    console.error("PUT /api/products/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    // FIX: params must be awaited in Next.js 15/16
    const { id } = await params;
    const db = await getDB();

    // Check existence before delete (optional but recommended)
    const [rows] = await db.execute("SELECT id FROM products WHERE id = ?", [id]);
    if (rows.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await db.execute("DELETE FROM products WHERE id=?", [id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}