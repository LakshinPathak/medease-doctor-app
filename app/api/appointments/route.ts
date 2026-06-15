import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Appointment from "@/lib/models/Appointment";
import BookedAppointment from "@/lib/models/BookedAppointment";
import { auth } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

// GET: Fetch appointments for a doctor
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const doctor = req.nextUrl.searchParams.get("doctor") || session.user.username;
    const appointments = await Appointment.find({ loggedInUser: doctor }).sort({
      Appointment_Date: 1,
    });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error("Get appointments error:", error);
    return NextResponse.json(
      { message: "Failed to fetch appointments" },
      { status: 500 }
    );
  }
}

// POST: Create a new appointment slot
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "doctor") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { Appointment_Date, availableTime } = await req.json();

    if (!Appointment_Date || !availableTime) {
      return NextResponse.json(
        { message: "Date and time are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Auto-compute day from date
    const date = new Date(Appointment_Date);
    const days = [
      "Sunday", "Monday", "Tuesday", "Wednesday",
      "Thursday", "Friday", "Saturday",
    ];
    const Appointment_Day = days[date.getDay()];

    const appointment = await Appointment.create({
      Appointment_id: uuidv4(),
      Appointment_Date: date,
      Appointment_Day,
      availableTime,
      loggedInUser: session.user.username,
    });

    return NextResponse.json({
      success: true,
      message: "Appointment slot created!",
      appointment,
    });
  } catch (error) {
    console.error("Create appointment error:", error);
    return NextResponse.json(
      { message: "Failed to create appointment" },
      { status: 500 }
    );
  }
}

// DELETE: Delete an appointment slot
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "doctor") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { Appointment_id } = await req.json();

    await connectDB();

    const result = await Appointment.findOneAndDelete({
      Appointment_id,
      loggedInUser: session.user.username,
    });

    if (!result) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 }
      );
    }

    // Cascade: delete any bookings associated with this slot
    await BookedAppointment.deleteMany({ Appointment_id });

    return NextResponse.json({
      success: true,
      message: "Appointment slot deleted!",
    });
  } catch (error) {
    console.error("Delete appointment error:", error);
    return NextResponse.json(
      { message: "Failed to delete appointment" },
      { status: 500 }
    );
  }
}

// PUT: Update an appointment slot
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "doctor") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { Appointment_id, Appointment_Date, availableTime } = await req.json();

    if (!Appointment_id) {
      return NextResponse.json(
        { message: "Appointment ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const updateData: Record<string, unknown> = {};
    if (Appointment_Date) {
      const date = new Date(Appointment_Date);
      const days = [
        "Sunday", "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday",
      ];
      updateData.Appointment_Date = date;
      updateData.Appointment_Day = days[date.getDay()];
    }
    if (availableTime) {
      updateData.availableTime = availableTime;
    }

    const updated = await Appointment.findOneAndUpdate(
      { Appointment_id, loggedInUser: session.user.username },
      updateData,
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Appointment not found" },
        { status: 404 }
      );
    }

    // Cascade: update any bookings associated with this slot
    if (Object.keys(updateData).length > 0) {
      await BookedAppointment.updateMany(
        { Appointment_id },
        { $set: updateData }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Appointment updated!",
      appointment: updated,
    });
  } catch (error) {
    console.error("Update appointment error:", error);
    return NextResponse.json(
      { message: "Failed to update appointment" },
      { status: 500 }
    );
  }
}
