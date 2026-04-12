import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { error: "Email is required", profile: null },
        { status: 400 }
      );
    }

    const db = await getDB();
    const user = await db.collection("users").findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return NextResponse.json({ profile: null });
    }

    return NextResponse.json({
      profile: {
        id: user.id || user._id.toString(),
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        country: user.country || "",
        bio: user.bio || "",
        avatar: user.avatar || null,
        date_of_birth: user.dateOfBirth || "",
      },
    });
  } catch (error) {
    console.error("GET /api/profile error:", error.message);
    return NextResponse.json(
      { error: error.message, profile: null },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { email, name, phone, address, city, bio, avatar } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    const db = await getDB();

    await db.collection("users").updateOne(
      { email: email.toLowerCase().trim() },
      {
        $set: {
          name: name || null,
          phone: phone || null,
          address: address || null,
          city: city || null,
          bio: bio || null,
          avatar: avatar || null,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/profile error:", error.message);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}