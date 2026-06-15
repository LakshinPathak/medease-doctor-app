// Patient Registration API
// POST /api/auth/register
// Accepts: { username, email, password }
// Returns: { success, message, user }

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { sendEmail, welcomePatientEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Accept both legacy (p_name/p_email/p_pass) and standard (username/email/password) field names
    const username = body.username || body.p_name;
    const email = body.email || body.p_email;
    const password = body.password || body.p_pass;

    // Validate required fields
    if (!username || !email || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Username already exists" },
        { status: 409 }
      );
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

    // Create new patient user (isAdmin=false, isDoctor=false)
    const user = await User.create({
      username,
      email,
      password,
      isAdmin: false,
      isDoctor: false,
    });

    // Send welcome email (non-blocking, don't fail registration on email error)
    try {
      const emailData = welcomePatientEmail(username, email);
      await sendEmail(emailData);
    } catch (emailErr) {
      console.warn("Welcome email failed (non-critical):", emailErr);
    }

    return NextResponse.json({
      success: true,
      message: "Registration successful!",
      user: { username: user.username, email: user.email },
    });
  } catch (error: unknown) {
    console.error("Registration error:", error);
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
