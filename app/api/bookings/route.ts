import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import BookedAppointment from "@/lib/models/BookedAppointment";
import Appointment from "@/lib/models/Appointment";
import User from "@/lib/models/User";
import { auth } from "@/lib/auth";
import {
  sendEmail,
  appointmentApprovedEmail,
} from "@/lib/email";
import { createNotification } from "@/lib/services/notifications";

// GET: Fetch booked appointments (by doctor or patient)
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const doctor = req.nextUrl.searchParams.get("doctor");
    const patient = req.nextUrl.searchParams.get("patient");

    let query = {};
    if (doctor) {
      query = { D_name: doctor };
    } else if (patient) {
      query = { P_name: patient };
    }

    const bookings = await BookedAppointment.find(query).sort({
      Appointment_Date: 1,
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Get bookings error:", error);
    return NextResponse.json(
      { message: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// POST: Book an appointment
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const {
      Appointment_id,
      Appointment_Date,
      availableTime,
      Appointment_Day,
      D_name,
    } = await req.json();

    if (!Appointment_id || !D_name) {
      return NextResponse.json(
        { message: "Appointment ID and doctor name are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if already booked
    const existingBooking = await BookedAppointment.findOne({
      Appointment_id,
      P_name: session.user.username,
    });

    if (existingBooking) {
      return NextResponse.json(
        { message: "You have already booked this appointment" },
        { status: 409 }
      );
    }

    const booking = await BookedAppointment.create({
      P_name: session.user.username,
      Appointment_id,
      Appointment_Date: new Date(Appointment_Date),
      availableTime,
      Appointment_Day,
      D_name,
      isApproved: false,
    });

    // Notify doctor about new booking
    await createNotification({
      recipient: D_name,
      type: "booking_received",
      title: "New Booking Received",
      message: `${session.user.username} booked an appointment on ${Appointment_Day}, ${new Date(Appointment_Date).toLocaleDateString()}.`,
      link: "/doctor",
      metadata: { bookingId: booking._id.toString(), patientName: session.user.username },
    });

    return NextResponse.json({
      success: true,
      message: "Appointment booked successfully!",
      booking,
    });
  } catch (error) {
    console.error("Book appointment error:", error);
    return NextResponse.json(
      { message: "Failed to book appointment" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a booked appointment
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, Appointment_id } = await req.json();

    await connectDB();

    let result;
    if (bookingId) {
      result = await BookedAppointment.findByIdAndDelete(bookingId);
    } else if (Appointment_id) {
      // For compatibility: delete by appointment ID and user
      const query: Record<string, string> = { Appointment_id };
      if (session.user.role === "patient") {
        query.P_name = session.user.username;
      } else if (session.user.role === "doctor") {
        query.D_name = session.user.username;
      }
      result = await BookedAppointment.findOneAndDelete(query);
    }

    if (!result) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Booking deleted!",
    });
  } catch (error) {
    console.error("Delete booking error:", error);
    return NextResponse.json(
      { message: "Failed to delete booking" },
      { status: 500 }
    );
  }
}

// PATCH: Approve a booked appointment
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "doctor") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { bookingId } = await req.json();

    await connectDB();

    const booking = await BookedAppointment.findByIdAndUpdate(
      bookingId,
      { isApproved: true },
      { new: true }
    );

    if (!booking) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    // Send approval email to patient
    const patient = await User.findOne({ username: booking.P_name });
    if (patient) {
      const dateStr = new Date(booking.Appointment_Date).toLocaleDateString();
      const emailData = appointmentApprovedEmail(
        booking.P_name,
        patient.email,
        booking.D_name,
        dateStr,
        booking.availableTime
      );
      await sendEmail(emailData);
    }

    // Notify patient about approval
    await createNotification({
      recipient: booking.P_name,
      type: "booking_approved",
      title: "Appointment Approved!",
      message: `Dr. ${session.user.username} approved your appointment on ${new Date(booking.Appointment_Date).toLocaleDateString()}.`,
      link: "/dashboard",
      metadata: { bookingId: booking._id.toString(), doctorName: session.user.username },
    });

    return NextResponse.json({
      success: true,
      message: "Appointment approved!",
      booking,
    });
  } catch (error) {
    console.error("Approve appointment error:", error);
    return NextResponse.json(
      { message: "Failed to approve appointment" },
      { status: 500 }
    );
  }
}
