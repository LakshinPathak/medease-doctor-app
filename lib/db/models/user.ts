/**
 * User Model
 *
 * Core data model for all platform users (patients, doctors, and admins).
 * Uses a single collection with role flags (isDoctor, isAdmin) to
 * differentiate user types.
 *
 * Features:
 * - Automatic password hashing via bcrypt pre-save hook
 * - Plaintext password migration for legacy accounts
 * - Mongoose validation with custom error messages
 * - Doctor-specific fields (Dr_type, bio, experience, etc.)
 *
 * Collection: users (in doctor_app_v2 database)
 */

import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

/** TypeScript interface for User documents */
export interface IUser extends Document {
  username: string;        // Unique login identifier
  email: string;           // User email address
  password: string;        // Bcrypt-hashed password
  isAdmin: boolean;        // Admin role flag
  isDoctor: boolean;       // Doctor role flag (false = patient)
  Dr_type: string;         // Doctor specialization (e.g., "Cardiologist")
  bio: string;             // Doctor biography (max 500 chars)
  experience: number;      // Years of experience (0-60)
  qualification: string;   // Doctor degree/qualification
  consultationFee: number; // Fee per consultation in INR (default: 500)
  profileImage: string;    // Profile image URL
  phone: string;           // Contact phone number
  location: string;        // Clinic/practice location
  createdAt: Date;         // Auto-generated timestamp
  updatedAt: Date;         // Auto-updated timestamp
  comparePassword(candidatePassword: string): Promise<boolean>;
}

/**
 * Mongoose schema definition with validation rules.
 * Timestamps are auto-managed by the { timestamps: true } option.
 */
const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: [true, "Username is required"], unique: true, trim: true, minlength: [2, "Username must be at least 2 characters"] },
    email: { type: String, required: [true, "Email is required"], trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"] },
    password: { type: String, required: [true, "Password is required"], minlength: [3, "Password must be at least 3 characters"] },
    isAdmin: { type: Boolean, default: false },
    isDoctor: { type: Boolean, default: false },
    Dr_type: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: [500, "Bio cannot exceed 500 characters"] },
    experience: { type: Number, default: 0, min: 0, max: 60 },
    qualification: { type: String, default: "" },
    consultationFee: { type: Number, default: 500, min: 0 },
    profileImage: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
  },
  { timestamps: true }
);

/**
 * Pre-save hook: Hash password before saving to database.
 * Skips hashing if the password field is unchanged or already hashed.
 * Detects bcrypt hashes by checking for $2a$ or $2b$ prefixes.
 */
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Compare a candidate password against the stored hash.
 * Also handles plaintext password migration: if a legacy plaintext
 * password matches, it is automatically hashed and saved.
 *
 * @param candidatePassword - The plain-text password to verify
 * @returns true if the password matches, false otherwise
 */
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) {
    return bcrypt.compare(candidatePassword, this.password);
  }
  // Plaintext migration: hash and save on first successful match
  if (candidatePassword === this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(candidatePassword, salt);
    await (this as IUser).save();
    return true;
  }
  return false;
};

/** Reuse existing model or create new one (prevents hot-reload re-compilation errors) */
const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
export default User;
