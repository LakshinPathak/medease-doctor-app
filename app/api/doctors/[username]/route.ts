import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Appointment from "@/lib/models/Appointment";

// GET: Fetch single doctor profile by username
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    await connectDB();

    const doctor = await User.findOne(
      { username, isDoctor: true },
      { password: 0 }
    ).lean();

    if (!doctor) {
      return NextResponse.json(
        { message: "Doctor not found" },
        { status: 404 }
      );
    }

    // Get available slot count
    const slotCount = await Appointment.countDocuments({
      loggedInUser: username,
    });

    return NextResponse.json({ ...doctor, availableSlots: slotCount });
  } catch (error) {
    console.error("Get doctor profile error:", error);
    return NextResponse.json(
      { message: "Failed to fetch doctor profile" },
      { status: 500 }
    );
  }
}
