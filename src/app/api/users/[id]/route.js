import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDB();
    const users = await db
      .collection("users")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formatted = users.map((u) => ({
      id: u.id || u._id.toString(),
      name: u.name || "—",
      email: u.email || "—",
      password: u.password || "",
      plain_password: u.plain_password || "",
      phone: u.phone || "",
      address: u.address || "",
      city: u.city || "",
      country: u.country || "",
      date_of_birth: u.dateOfBirth || "",
      created_at: u.createdAt || new Date(),
    }));

    return NextResponse.json({ users: formatted });
  } catch (error) {
    console.error("GET /api/users error:", error.message);
    return NextResponse.json(
      { error: error.message, users: [] },
      { status: 500 }
    );
  }
}