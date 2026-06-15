/**
 * Notification Model
 *
 * In-app notification system for real-time event alerts.
 * Notifications are created server-side and displayed via
 * the NotificationBell component with polling.
 *
 * Notification Types:
 * - booking_received: Doctor gets notified of new booking
 * - booking_approved: Patient gets notified of approval
 * - prescription_added: Patient gets notified of new prescription
 * - review_received: Doctor gets notified of new review
 *
 * Indexes:
 * - { recipient, isRead, createdAt: -1 }: fast unread notification queries
 *
 * Collection: notifications (in doctor_app_v2 database)
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  recipient: string;
  type:
    | "booking_received"
    | "booking_approved"
    | "booking_rejected"
    | "slot_cancelled"
    | "prescription_added"
    | "review_received";
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  metadata: {
    bookingId?: string;
    doctorName?: string;
    patientName?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: String,
      required: [true, "Recipient is required"],
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "booking_received",
        "booking_approved",
        "booking_rejected",
        "slot_cancelled",
        "prescription_added",
        "review_received",
      ],
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String, default: "/" },
    isRead: { type: Boolean, default: false, index: true },
    metadata: {
      bookingId: String,
      doctorName: String,
      patientName: String,
    },
  },
  { timestamps: true }
);

// Compound index for fast queries: unread notifications for a user
NotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
