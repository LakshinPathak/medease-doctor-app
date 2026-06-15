/**
 * Review Model
 *
 * Stores patient reviews and ratings for doctors.
 * Only approved bookings can be reviewed, and each booking
 * can only be reviewed once (enforced by unique compound index).
 *
 * Indexes:
 * - { patient, bookingId } unique: prevents duplicate reviews
 * - { doctor, createdAt: -1 }: fast lookup for doctor's review feed
 *
 * Relationships:
 * - patient -> User.username
 * - doctor -> User.username
 * - bookingId -> BookedAppointment._id
 *
 * Collection: reviews (in doctor_app_v2 database)
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReview extends Document {
  patient: string;
  doctor: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    patient: {
      type: String,
      required: [true, "Patient username is required"],
      index: true,
    },
    doctor: {
      type: String,
      required: [true, "Doctor username is required"],
      index: true,
    },
    bookingId: {
      type: String,
      required: [true, "Booking ID is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    comment: {
      type: String,
      default: "",
      maxlength: [500, "Comment cannot exceed 500 characters"],
    },
  },
  { timestamps: true }
);

// One review per booking
ReviewSchema.index({ patient: 1, bookingId: 1 }, { unique: true });
// Fast lookup for doctor's reviews
ReviewSchema.index({ doctor: 1, createdAt: -1 });

const Review: Model<IReview> =
  mongoose.models.Review ||
  mongoose.model<IReview>("Review", ReviewSchema);

export default Review;
