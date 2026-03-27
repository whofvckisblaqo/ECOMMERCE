import { getDB } from "@/lib/db";
import { migrate } from "@/lib/migrate";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    await migrate();
    const body = await request.json();
    const {
      name,
      email,
      password,
      phone,
      address,
      city,
      country,
      dateOfBirth,
    } = body;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
        { status: 400 }
      );
    }

    if (name.trim().length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const db = await getDB();

    // Check if email already exists
    const [existing] = await db.execute(
      "SELECT id FROM users WHERE email=?",
      [email.toLowerCase().trim()]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    const id = crypto.randomUUID();

    // Save all fields to database
    await db.execute(
      `INSERT INTO users 
        (id, name, email, password, phone, address, city, country, date_of_birth) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        name.trim(),
        email.toLowerCase().trim(),
        hashedPassword,
        phone || null,
        address || null,
        city || null,
        country || null,
        dateOfBirth || null,
      ]
    );

    console.log("✅ User created:", email);

    return NextResponse.json({
      success: true,
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("POST /api/register error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}