import { getDB } from "@/lib/db";
import { migrate } from "@/lib/migrate";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await migrate();
    const db = await getDB();
    const [rows] = await db.execute(
      "SELECT * FROM orders ORDER BY created_at DESC"
    );

    const orders = rows.map((row) => ({
      id: row.id,
      date: row.created_at,
      items: typeof row.items === "string" ? JSON.parse(row.items) : row.items,
      total: row.total,
      paymentMethod: row.payment_method,
      status: row.status,
      delivery: {
        name: row.customer_name,
        email: row.customer_email,
        phone: row.customer_phone,
        address: row.customer_address,
        city: row.customer_city,
      },
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { id, items, total, paymentMethod, status, delivery } = body;
    const db = await getDB();

    await db.execute(
      `INSERT INTO orders
        (id, customer_name, customer_email, customer_phone, customer_address, customer_city, items, total, payment_method, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        delivery.name,
        delivery.email,
        delivery.phone,
        delivery.address,
        delivery.city,
        JSON.stringify(items),
        total,
        paymentMethod,
        status,
      ]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}