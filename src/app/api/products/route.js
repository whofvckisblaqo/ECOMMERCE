import { getDB } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const db = await getDB();
    const products = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formatted = products.map((p) => ({
      ...p,
      id: p._id.toString(),
      _id: undefined,
    }));

    return NextResponse.json({ products: formatted });
  } catch (error) {
    console.error("GET /api/products error:", error.message);
    return NextResponse.json(
      { error: error.message, products: [] },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, price, image, description } = body;

    if (!name || !price || !image || !description) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const db = await getDB();
    const result = await db.collection("products").insertOne({
      name,
      price,
      image,
      description,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    });
  } catch (error) {
    console.error("POST /api/products error:", error.message);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}