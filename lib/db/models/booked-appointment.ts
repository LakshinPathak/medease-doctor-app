/**
 * Booked Appointment Model
 *
 * Represents a patient's booking of a doctor's appointment slot.
 * Acts as the junction between patients and doctors.
 *
 * Lifecycle:
 * 1. Patient books a slot -> isApproved = false
 * 2. Doctor approves -> isApproved = true (triggers email + notification)
 * 3. After approval, doctor can add prescriptions and patient can leave reviews
 *
 * Relationships:
 * - P_name -> User.username (patient)
 * - D_name -> User.username (doctor)
 * - Appointment_id -> Appointment.Appointment_id (the original slot)
 *
 * Collection: bookedappointments (in doctor_app_v2 database)
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBookedAppointment extends Document {
  P_name: string; // Patient username
  Appointment_id: string;
  Appointment_Date: Date;
  availableTime: string;
  Appointment_Day: string;
  D_name: string; // Doctor username
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BookedAppointmentSchema = new Schema<IBookedAppointment>(
  {
    P_name: {
      type: String,
      required: [true, "Patient name is required"],
      index: true,
    },
    Appointment_id: {
      type: String,
      required: true,
      index: true,
    },
    Appointment_Date: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    availableTime: {
      type: String,
      required: [true, "Available time is required"],
    },
    Appointment_Day: {
      type: String,
      required: [true, "Appointment day is required"],
    },
    D_name: {
      type: String,
      required: [true, "Doctor name is required"],
      index: true,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const BookedAppointment: Model<IBookedAppointment> =
  mongoose.models.BookedAppointment ||
  mongoose.model<IBookedAppointment>(
    "BookedAppointment",
    BookedAppointmentSchema
  );

export default BookedAppointment;
