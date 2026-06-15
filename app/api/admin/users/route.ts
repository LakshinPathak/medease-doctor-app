import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Appointment from "@/lib/models/Appointment";
import BookedAppointment from "@/lib/models/BookedAppointment";
import Review from "@/lib/models/Review";
import Prescription from "@/lib/models/Prescription";
import Notification from "@/lib/models/Notification";
import { auth } from "@/lib/auth";

// GET: List all users (admin only)
export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const users = await User.find({}).select("-password").sort({ createdAt: -1 });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { message: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a user (admin only, with cascade)
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { userId, username } = await req.json();

    await connectDB();

    // Don't allow self-deletion
    if (username === session.user.username) {
      return NextResponse.json(
        { message: "Cannot delete your own account" },
        { status: 400 }
      );
    }

    // Cascade delete: all related data across V2 collections
    await Appointment.deleteMany({ loggedInUser: username });
    await BookedAppointment.deleteMany({
      $or: [{ P_name: username }, { D_name: username }],
    });
    await Review.deleteMany({
      $or: [{ patient: username }, { doctor: username }],
    });
    await Prescription.deleteMany({
      $or: [{ patient: username }, { doctor: username }],
    });
    await Notification.deleteMany({ recipient: username });

    let result;
    if (userId) {
      result = await User.findByIdAndDelete(userId);
    } else {
      result = await User.findOneAndDelete({ username });
    }

    if (!result) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User and related data deleted!",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json(
      { message: "Failed to delete user" },
      { status: 500 }
    );
  }
}

// PUT: Update a user (admin only)
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { username, newEmail, newPassword } = await req.json();

    if (!username) {
      return NextResponse.json(
        { message: "Username is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ username });
    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    if (newEmail) user.email = newEmail;
    if (newPassword) user.password = newPassword; // Will be hashed by pre-save hook

    await user.save();

    return NextResponse.json({
      success: true,
      message: "User updated!",
    });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { message: "Failed to update user" },
      { status: 500 }
    );
  }
}
