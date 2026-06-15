/**
 * Appointment (Slot) Model
 *
 * Represents available time slots created by doctors.
 * Patients browse and book these slots through the dashboard.
 *
 * Relationships:
 * - loggedInUser -> User.username (doctor who created the slot)
 * - Appointment_id is referenced by BookedAppointment
 *
 * When a slot is deleted, the API cascades to delete related BookedAppointments.
 *
 * Collection: appointments (in doctor_app_v2 database)
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAppointment extends Document {
  Appointment_id: string;
  Appointment_Date: Date;
  Appointment_Day: string;
  availableTime: string;
  loggedInUser: string; // Doctor username
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    Appointment_id: {
      type: String,
      required: true,
      unique: true,
    },
    Appointment_Date: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    Appointment_Day: {
      type: String,
      required: [true, "Appointment day is required"],
    },
    availableTime: {
      type: String,
      required: [true, "Available time is required"],
    },
    loggedInUser: {
      type: String,
      required: [true, "Doctor username is required"],
      index: true,
    },
  },
  { timestamps: true }
);

const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>("Appointment", AppointmentSchema);

export default Appointment;
