import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import BookedAppointment from "@/lib/models/BookedAppointment";
import { auth } from "@/lib/auth";

// GET: Admin analytics
export async function GET() {
  try {
    const session = await auth();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // User counts
    const totalUsers = await User.countDocuments();
    const totalDoctors = await User.countDocuments({ isDoctor: true });
    const totalPatients = await User.countDocuments({
      isDoctor: false,
      isAdmin: false,
    });

    // Total bookings + revenue
    const totalBookings = await BookedAppointment.countDocuments();
    const approvedBookings = await BookedAppointment.countDocuments({
      isApproved: true,
    });
    const totalRevenue = approvedBookings * 500;

    // User growth (last 6 months)
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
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

    // Doctor utilization (bookings per doctor)
    const doctorUtilization = await BookedAppointment.aggregate([
      {
        $group: {
          _id: "$D_name",
          totalBookings: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ["$isApproved", true] }, 1, 0] },
          },
        },
      },
      { $sort: { totalBookings: -1 } },
      { $limit: 10 },
    ]);

    // Monthly bookings trend
    const monthlyBookings = await BookedAppointment.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
          revenue: {
            $sum: { $cond: [{ $eq: ["$isApproved", true] }, 500, 0] },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    return NextResponse.json({
      totalUsers,
      totalDoctors,
      totalPatients,
      totalBookings,
      approvedBookings,
      totalRevenue,
      userGrowth: userGrowth.map((u) => ({
        month: `${months[u._id.month - 1]} ${u._id.year}`,
        count: u.count,
      })),
      doctorUtilization: doctorUtilization.map((d) => ({
        doctor: d._id,
        bookings: d.totalBookings,
        approved: d.approved,
      })),
      monthlyBookings: monthlyBookings.map((m) => ({
        month: `${months[m._id.month - 1]} ${m._id.year}`,
        bookings: m.count,
        revenue: m.revenue,
      })),
    });
  } catch (error) {
    console.error("Admin analytics error:", error);
    return NextResponse.json(
      { message: "Failed to fetch admin analytics" },
      { status: 500 }
    );
  }
}
