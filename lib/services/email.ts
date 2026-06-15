import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    await transporter.sendMail({
      from: `"MedEase" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Email send error:", error);
    return { success: false, error };
  }
}

export function welcomePatientEmail(
  username: string,
  email: string
): EmailOptions {
  return {
    to: email,
    subject: "Welcome to MedEase - Registration Successful",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0ea5e9;">Welcome to MedEase!</h2>
        <p>Dear <strong>${username}</strong>,</p>
        <p>Your account has been successfully created.</p>
        <div style="background: #f0f9ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Username:</strong> ${username}</p>
          <p style="margin: 4px 0;"><strong>Email:</strong> ${email}</p>
        </div>
        <p>You can now login and book appointments with our doctors.</p>
        <p style="color: #64748b; font-size: 12px;">- MedEase Team</p>
      </div>
    `,
  };
}

export function welcomeDoctorEmail(
  username: string,
  email: string,
  specialization: string
): EmailOptions {
  return {
    to: email,
    subject: "Welcome to MedEase - Doctor Registration Successful",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0ea5e9;">Welcome to MedEase, Dr. ${username}!</h2>
        <p>Your doctor account has been successfully created.</p>
        <div style="background: #f0f9ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Username:</strong> ${username}</p>
          <p style="margin: 4px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 4px 0;"><strong>Specialization:</strong> ${specialization}</p>
        </div>
        <p>You can now login to manage your appointment slots.</p>
        <p style="color: #64748b; font-size: 12px;">- MedEase Team</p>
      </div>
    `,
  };
}

export function appointmentApprovedEmail(
  patientName: string,
  patientEmail: string,
  doctorName: string,
  appointmentDate: string,
  appointmentTime: string
): EmailOptions {
  return {
    to: patientEmail,
    subject: "Appointment Approved - MedEase",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #22c55e;">Appointment Approved!</h2>
        <p>Dear <strong>${patientName}</strong>,</p>
        <p>Your appointment has been approved by <strong>Dr. ${doctorName}</strong>.</p>
        <div style="background: #f0fdf4; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Doctor:</strong> Dr. ${doctorName}</p>
          <p style="margin: 4px 0;"><strong>Date:</strong> ${appointmentDate}</p>
          <p style="margin: 4px 0;"><strong>Time:</strong> ${appointmentTime}</p>
        </div>
        <p style="color: #64748b; font-size: 12px;">- MedEase Team</p>
      </div>
    `,
  };
}
