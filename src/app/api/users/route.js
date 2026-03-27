import { getDB } from "@/lib/db";
import { migrate } from "@/lib/migrate";
import { NextResponse } from "next/server";

// GET all users — for admin only
export async function GET() {
  try {
    await migrate();
    const db = await getDB();

    const [rows] = await db.execute(
      `SELECT 
        id, name, email, password, phone, 
        address, city, country, date_of_birth, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    return NextResponse.json({ users: rows });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}