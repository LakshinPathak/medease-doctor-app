import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { auth } from "@/lib/auth";

// PUT: Update own doctor profile
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "doctor") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { bio, experience, qualification, consultationFee, phone, location } =
      await req.json();

    await connectDB();

    const updateData: Record<string, unknown> = {};
    if (bio !== undefined) updateData.bio = bio;
    if (experience !== undefined) updateData.experience = experience;
    if (qualification !== undefined) updateData.qualification = qualification;
    if (consultationFee !== undefined)
      updateData.consultationFee = consultationFee;
    if (phone !== undefined) updateData.phone = phone;
    if (location !== undefined) updateData.location = location;

    const updated = await User.findOneAndUpdate(
      { username: session.user.username },
      { $set: updateData },
      { new: true, select: "-password" }
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated!",
      user: updated,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { message: "Failed to update profile" },
      { status: 500 }
    );
  }
}
