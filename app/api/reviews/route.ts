import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Review from "@/lib/models/Review";
import BookedAppointment from "@/lib/models/BookedAppointment";
import { auth } from "@/lib/auth";
import { createNotification } from "@/lib/services/notifications";

// GET: Fetch reviews for a doctor
export async function GET(req: NextRequest) {
  try {
    const doctor = req.nextUrl.searchParams.get("doctor");
    if (!doctor) {
      return NextResponse.json(
        { message: "Doctor parameter is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const reviews = await Review.find({ doctor })
      .sort({ createdAt: -1 })
      .limit(50);

    // Calculate average rating
    const stats = await Review.aggregate([
      { $match: { doctor } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const avgRating = stats[0]?.avgRating || 0;
    const totalReviews = stats[0]?.totalReviews || 0;

    return NextResponse.json({
      reviews,
      avgRating: Math.round(avgRating * 10) / 10,
      totalReviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);
    return NextResponse.json(
      { message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// POST: Submit a review (patient only)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "patient") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, rating, comment } = await req.json();

    if (!bookingId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Valid booking ID and rating (1-5) are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Verify the booking exists, belongs to this patient, and is approved
    const booking = await BookedAppointment.findById(bookingId);
    if (!booking) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    if (booking.P_name !== session.user.username) {
      return NextResponse.json(
        { message: "You can only review your own appointments" },
        { status: 403 }
      );
    }

    if (!booking.isApproved) {
      return NextResponse.json(
        { message: "You can only review approved appointments" },
        { status: 400 }
      );
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      patient: session.user.username,
      bookingId,
    });

    if (existingReview) {
      return NextResponse.json(
        { message: "You have already reviewed this appointment" },
        { status: 409 }
      );
    }

    const review = await Review.create({
      patient: session.user.username,
      doctor: booking.D_name,
      bookingId,
      rating: Math.round(rating),
      comment: comment?.slice(0, 500) || "",
    });

    // Notify doctor about new review
    await createNotification({
      recipient: booking.D_name,
      type: "review_received",
      title: "New Review Received",
      message: `${session.user.username} gave you ${rating} star${rating > 1 ? "s" : ""}${comment ? ` - "${comment.slice(0, 60)}${comment.length > 60 ? "..." : ""}"` : "."}.`,
      link: "/doctor",
      metadata: {
        patientName: session.user.username,
        bookingId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review submitted!",
      review,
    });
  } catch (error) {
    console.error("Submit review error:", error);
    return NextResponse.json(
      { message: "Failed to submit review" },
      { status: 500 }
    );
  }
}
