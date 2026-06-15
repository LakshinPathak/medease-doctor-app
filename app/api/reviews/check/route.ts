import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Review from "@/lib/models/Review";
import { auth } from "@/lib/auth";

// GET: Check if a review exists for a specific booking by the current user
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ exists: false });
    }

    const bookingId = req.nextUrl.searchParams.get("bookingId");
    if (!bookingId) {
      return NextResponse.json({ exists: false });
    }

    await connectDB();

    const review = await Review.findOne({
      patient: session.user.username,
      bookingId,
    }).lean();

    return NextResponse.json({ exists: !!review });
  } catch (error) {
    console.error("Check review error:", error);
    return NextResponse.json({ exists: false });
  }
}
