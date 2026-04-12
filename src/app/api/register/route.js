import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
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

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required" },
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
    const existing = await db.collection("users").findOne({
      email: email.toLowerCase().trim(),
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    const id = crypto.randomUUID();

    await db.collection("users").insertOne({
      id,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      plain_password: password,
      phone: phone || null,
      address: address || null,
      city: city || null,
      country: country || null,
      dateOfBirth: dateOfBirth || null,
      createdAt: new Date(),
    });

    console.log("✅ User created:", email);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/register error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}