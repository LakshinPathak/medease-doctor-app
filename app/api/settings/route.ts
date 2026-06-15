import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { newEmail, newPassword } = await req.json();

    if (!newEmail && !newPassword) {
      return NextResponse.json(
        { success: false, message: "At least one field to update is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ username: session.user.username });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    if (newEmail) user.email = newEmail;
    if (newPassword) user.password = newPassword; // Hashed by pre-save hook

    await user.save();

    return NextResponse.json({
      success: true,
      message: "Settings updated successfully!",
    });
  } catch (error) {
    console.error("Settings error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update settings" },
      { status: 500 }
    );
  }
}
