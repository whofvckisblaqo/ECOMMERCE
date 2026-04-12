import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const db = await getDB();
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    let query = {};
    if (email) {
      query = {
        "delivery.email": {
          $regex: new RegExp(`^${email.trim()}$`, "i"),
        },
      };
    }

    const orders = await db
      .collection("orders")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    const formatted = orders.map((o) => ({
      id: o.id || o._id.toString(),
      date: o.createdAt || o.date,
      items: o.items || [],
      total: o.total || 0,
      paymentMethod: o.paymentMethod || "—",
      status: o.status || "Processing",
      delivery: o.delivery || {},
    }));

    return NextResponse.json({ orders: formatted });
  } catch (error) {
    console.error("GET /api/orders error:", error.message);
    return NextResponse.json(
      { error: error.message, orders: [] },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { id, items, total, paymentMethod, status, delivery } = body;

    console.log("Saving order:", id, delivery?.email);

    if (!id || !delivery?.email) {
      return NextResponse.json(
        { error: "Order ID and delivery email are required" },
        { status: 400 }
      );
    }

    const db = await getDB();

    const existing = await db.collection("orders").findOne({ id });
    if (existing) {
      console.log("Order already exists:", id);
      return NextResponse.json({ success: true });
    }

    await db.collection("orders").insertOne({
      id,
      items: items || [],
      total: total || 0,
      paymentMethod: paymentMethod || "Pay on Delivery",
      status: status || "Processing",
      delivery: {
        name: delivery.name || "",
        email: delivery.email.toLowerCase().trim(),
        phone: delivery.phone || "",
        address: delivery.address || "",
        city: delivery.city || "",
      },
      createdAt: new Date(),
    });

    console.log("✅ Order saved to MongoDB:", id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/orders error:", error.message);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}