import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import BookedAppointment from "@/lib/models/BookedAppointment";
import Review from "@/lib/models/Review";
import { auth } from "@/lib/auth";

// GET: Analytics for doctor or patient
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const role = req.nextUrl.searchParams.get("role") || session.user.role;

    if (role === "doctor") {
      return NextResponse.json(await getDoctorAnalytics(session.user.username));
    }

    if (role === "patient") {
      return NextResponse.json(
        await getPatientAnalytics(session.user.username)
      );
    }

    return NextResponse.json({ message: "Invalid role" }, { status: 400 });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { message: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}

async function getDoctorAnalytics(username: string) {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  // Total patients (distinct)
  const distinctPatients = await BookedAppointment.distinct("P_name", {
    D_name: username,
  });

  // Approval stats
  const totalBookings = await BookedAppointment.countDocuments({
    D_name: username,
  });
  const approvedBookings = await BookedAppointment.countDocuments({
    D_name: username,
    isApproved: true,
  });

  // Popular time slots
  const popularTimes = await BookedAppointment.aggregate([
    { $match: { D_name: username } },
    { $group: { _id: "$availableTime", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  // Monthly bookings (last 6 months)
  const monthlyBookings = await BookedAppointment.aggregate([
    {
      $match: {
        D_name: username,
        createdAt: { $gte: sixMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  // Rating stats
  const ratingStats = await Review.aggregate([
    { $match: { doctor: username } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  return {
    totalPatients: distinctPatients.length,
    totalBookings,
    approvedBookings,
    approvalRate: totalBookings > 0
      ? Math.round((approvedBookings / totalBookings) * 100)
      : 0,
    popularTimes: popularTimes.map((t) => ({
      time: t._id,
      count: t.count,
    })),
    monthlyBookings: monthlyBookings.map((m) => ({
      month: `${months[m._id.month - 1]} ${m._id.year}`,
      count: m.count,
    })),
    avgRating: Math.round((ratingStats[0]?.avgRating || 0) * 10) / 10,
    totalReviews: ratingStats[0]?.totalReviews || 0,
  };
}

async function getPatientAnalytics(username: string) {
  const now = new Date();

  // Total appointments
  const totalAppointments = await BookedAppointment.countDocuments({
    P_name: username,
  });

  // Upcoming (approved + future date)
  const upcomingCount = await BookedAppointment.countDocuments({
    P_name: username,
    isApproved: true,
    Appointment_Date: { $gte: now },
  });

  // Completed (approved + past date)
  const completedCount = await BookedAppointment.countDocuments({
    P_name: username,
    isApproved: true,
    Appointment_Date: { $lt: now },
  });

  // Pending
  const pendingCount = await BookedAppointment.countDocuments({
    P_name: username,
    isApproved: false,
  });

  // Distinct doctors visited
  const doctorsVisited = await BookedAppointment.distinct("D_name", {
    P_name: username,
  });

  return {
    totalAppointments,
    upcomingCount,
    completedCount,
    pendingCount,
    doctorsVisited: doctorsVisited.length,
    doctorNames: doctorsVisited,
  };
}
