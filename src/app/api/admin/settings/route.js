import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// GET settings
export async function GET() {
  try {
    const db = await getDB();
    const settings = await db
      .collection("settings")
      .findOne({ type: "admin" });

    return NextResponse.json({
      settings: settings || {
        storeName: "Blaqo Techstore",
        storeEmail: "hello@blaqo.com",
        storePhone: "+234 801 234 5678",
        storeAddress: "Enugu, Nigeria",
        currency: "NGN",
        deliveryFee: "0",
        notifications: {
          emailOnOrder: true,
          emailOnPayment: true,
          emailOnSignup: false,
        },
        adminUsername: process.env.NEXT_PUBLIC_ADMIN_USERNAME || "admin",
        adminPassword: process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "blaqoadmin2024",
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT update settings
export async function PUT(request) {
  try {
    const body = await request.json();
    const db = await getDB();

    await db.collection("settings").updateOne(
      { type: "admin" },
      { $set: { ...body, type: "admin", updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}