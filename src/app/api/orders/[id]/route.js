import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status } = body;
    const db = await getDB();

    await db.execute("UPDATE orders SET status=? WHERE id=?", [status, id]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}