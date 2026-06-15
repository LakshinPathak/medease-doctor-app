// Doctor Registration API
// POST /api/auth/doctor-register
// Accepts: { username, email, password, Dr_type } OR legacy { d_name, d_email, d_pass, d_type }
// Returns: { success, message, user }

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import { sendEmail, welcomeDoctorEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Accept both standard and legacy field names
    const username = body.username || body.d_name;
    const email = body.email || body.d_email;
    const password = body.password || body.d_pass;
    const specialization = body.Dr_type || body.d_type || body.specialization;

    // Validate required fields
    if (!username || !email || !password || !specialization) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check for existing username
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Username already exists" },
        { status: 409 }
      );
    }

    // Check for existing email
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

    // Create doctor user (isDoctor=true)
    const user = await User.create({
      username,
      email,
      password,
      isAdmin: false,
      isDoctor: true,
      Dr_type: specialization,
    });

    // Send welcome email (non-blocking)
    try {
      const emailData = welcomeDoctorEmail(username, email, specialization);
      await sendEmail(emailData);
    } catch (emailErr) {
      console.warn("Doctor welcome email failed (non-critical):", emailErr);
    }

    return NextResponse.json({
      success: true,
      message: "Doctor registration successful!",
      user: { username: user.username, email: user.email },
    });
  } catch (error: unknown) {
    console.error("Doctor registration error:", error);
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
