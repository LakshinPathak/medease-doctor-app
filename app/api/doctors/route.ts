import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Appointment from "@/lib/models/Appointment";
import { auth } from "@/lib/auth";

// GET: List all doctors or filter by specialization
// Supports both authenticated (dashboard) and public (/doctors) access
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const typesParam = req.nextUrl.searchParams.get("types");
    const isPublic = req.nextUrl.searchParams.get("all") === "true";

    // Public endpoint doesn't require auth; dashboard endpoint does
    if (!isPublic) {
      const session = await auth();
      if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }
    }

    let query: Record<string, unknown> = { isDoctor: true };

    if (typesParam) {
      const types = typesParam.split(",").filter(Boolean);
      if (types.length > 0) {
        query = { isDoctor: true, Dr_type: { $in: types } };
      }
    }

    const doctors = await User.find(query).select("-password").lean();

    // Get available appointment count for each doctor
    const doctorsWithSlots = await Promise.all(
      doctors.map(async (doc) => {
        const slotCount = await Appointment.countDocuments({
          loggedInUser: doc.username,
        });
        return {
          _id: doc._id,
          username: doc.username,
          email: doc.email,
          Dr_type: doc.Dr_type,
          bio: doc.bio || "",
          experience: doc.experience || 0,
          qualification: doc.qualification || "",
          consultationFee: doc.consultationFee || 500,
          location: doc.location || "",
          phone: doc.phone || "",
          availableSlots: slotCount,
        };
      })
    );

    return NextResponse.json(doctorsWithSlots);
  } catch (error) {
    console.error("Get doctors error:", error);
    return NextResponse.json(
      { message: "Failed to fetch doctors" },
      { status: 500 }
    );
  }
}
