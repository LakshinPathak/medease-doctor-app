import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Prescription from "@/lib/models/Prescription";
import BookedAppointment from "@/lib/models/BookedAppointment";
import { auth } from "@/lib/auth";
import { createNotification } from "@/lib/services/notifications";

// GET: Fetch prescriptions
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const bookingId = req.nextUrl.searchParams.get("bookingId");
    const patient = req.nextUrl.searchParams.get("patient");

    if (bookingId) {
      const prescription = await Prescription.findOne({ bookingId });
      return NextResponse.json({ prescription });
    }

    if (patient) {
      // Verify the patient is requesting their own prescriptions
      if (session.user.role === "patient" && session.user.username !== patient) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
      }
      const prescriptions = await Prescription.find({ patient }).sort({
        createdAt: -1,
      });
      return NextResponse.json({ prescriptions });
    }

    // Doctor fetching their own prescriptions
    if (session.user.role === "doctor") {
      const prescriptions = await Prescription.find({
        doctor: session.user.username,
      }).sort({ createdAt: -1 });
      return NextResponse.json({ prescriptions });
    }

    return NextResponse.json(
      { message: "Missing query parameter" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Get prescriptions error:", error);
    return NextResponse.json(
      { message: "Failed to fetch prescriptions" },
      { status: 500 }
    );
  }
}

// POST: Create a prescription (doctor only)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "doctor") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, diagnosis, medications, notes } = await req.json();

    if (!bookingId || !diagnosis) {
      return NextResponse.json(
        { message: "Booking ID and diagnosis are required" },
        { status: 400 }
      );
    }

    if (
      (!medications || medications.length === 0) &&
      (!notes || notes.trim() === "")
    ) {
      return NextResponse.json(
        { message: "At least one medication or notes are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Verify the booking exists, belongs to this doctor, and is approved
    const booking = await BookedAppointment.findById(bookingId);
    if (!booking) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.D_name !== session.user.username) {
      return NextResponse.json(
        { message: "You can only prescribe for your own patients" },
        { status: 403 }
      );
    }

    if (!booking.isApproved) {
      return NextResponse.json(
        { message: "Booking must be approved before prescribing" },
        { status: 400 }
      );
    }

    // Check if already prescribed
    const existing = await Prescription.findOne({ bookingId });
    if (existing) {
      return NextResponse.json(
        { message: "Prescription already exists for this booking" },
        { status: 409 }
      );
    }

    const prescription = await Prescription.create({
      bookingId,
      doctor: session.user.username,
      patient: booking.P_name,
      diagnosis,
      medications: medications || [],
      notes: notes || "",
    });

    // Notify patient about new prescription
    await createNotification({
      recipient: booking.P_name,
      type: "prescription_added",
      title: "Prescription Ready",
      message: `Dr. ${session.user.username} has added a prescription for your appointment. View it in your dashboard.`,
      link: "/dashboard",
      metadata: {
        bookingId,
        doctorName: session.user.username,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Prescription created!",
      prescription,
    });
  } catch (error) {
    console.error("Create prescription error:", error);
    return NextResponse.json(
      { message: "Failed to create prescription" },
      { status: 500 }
    );
  }
}
