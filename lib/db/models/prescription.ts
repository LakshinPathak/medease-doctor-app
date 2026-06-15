/**
 * Prescription Model
 *
 * Digital prescriptions issued by doctors for approved appointments.
 * Each booking can have at most one prescription (enforced by unique bookingId).
 *
 * Embedded sub-document: IMedication
 * - name, dosage, frequency, duration
 * - Stored as array within the prescription document
 *
 * Relationships:
 * - bookingId -> BookedAppointment._id (one-to-one)
 * - doctor -> User.username
 * - patient -> User.username
 *
 * Collection: prescriptions (in doctor_app_v2 database)
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface IPrescription extends Document {
  bookingId: string;
  doctor: string;
  patient: string;
  diagnosis: string;
  medications: IMedication[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const MedicationSchema = new Schema<IMedication>(
  {
    name: { type: String, required: [true, "Medication name is required"] },
    dosage: { type: String, required: [true, "Dosage is required"] },
    frequency: { type: String, required: [true, "Frequency is required"] },
    duration: { type: String, required: [true, "Duration is required"] },
  },
  { _id: false }
);

const PrescriptionSchema = new Schema<IPrescription>(
  {
    bookingId: {
      type: String,
      required: [true, "Booking ID is required"],
      unique: true,
      index: true,
    },
    doctor: {
      type: String,
      required: [true, "Doctor username is required"],
      index: true,
    },
    patient: {
      type: String,
      required: [true, "Patient username is required"],
      index: true,
    },
    diagnosis: {
      type: String,
      required: [true, "Diagnosis is required"],
      maxlength: [1000, "Diagnosis cannot exceed 1000 characters"],
    },
    medications: {
      type: [MedicationSchema],
      default: [],
    },
    notes: {
      type: String,
      default: "",
      maxlength: [2000, "Notes cannot exceed 2000 characters"],
    },
  },
  { timestamps: true }
);

const Prescription: Model<IPrescription> =
  mongoose.models.Prescription ||
  mongoose.model<IPrescription>("Prescription", PrescriptionSchema);

export default Prescription;
