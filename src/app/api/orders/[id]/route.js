import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    console.log("Updating order status:", id, "→", status);

    if (!id) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      );
    }

    const db = await getDB();

    // Try updating by custom id field first
    let result = await db.collection("orders").updateOne(
      { id: id },
      { $set: { status, updatedAt: new Date() } }
    );

    console.log("Update by id field — matched:", result.matchedCount);

    // If not found by custom id try by MongoDB _id
    if (result.matchedCount === 0) {
      try {
        const { ObjectId } = await import("mongodb");
        result = await db.collection("orders").updateOne(
          { _id: new ObjectId(id) },
          { $set: { status, updatedAt: new Date() } }
        );
        console.log("Update by _id — matched:", result.matchedCount);
      } catch {
        console.log("Could not parse as ObjectId");
      }
    }

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    console.log("✅ Order status updated:", id, "→", status);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error.message);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}