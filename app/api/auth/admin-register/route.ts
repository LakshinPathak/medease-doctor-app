import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

export async function POST(req: NextRequest) {
  try {
    const { username, email, password } = await req.json();
    const securityKey = req.headers.get("authorization");

    if (!username || !email || !password || !securityKey) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    // Validate security key
    if (securityKey !== process.env.ADMIN_SECRET_KEY) {
      return NextResponse.json(
        { success: false, message: "Invalid security key" },
        { status: 403 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Username already exists" },
        { status: 409 }
      );
    }

    await User.create({
      username,
      email,
      password,
      isAdmin: true,
      isDoctor: false,
    });

    return NextResponse.json({
      success: true,
      message: "Admin created successfully!",
    });
  } catch (error: unknown) {
    console.error("Admin creation error:", error);
    const message = error instanceof Error ? error.message : "Admin creation failed";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
