/**
 * Shared TypeScript interfaces for the Doctor App.
 * Used across dashboard pages, API routes, and components.
 */

/** Appointment slot created by a doctor */
export interface ISlot {
  _id: string;
  Appointment_id: string;
  Appointment_Date: string;
  Appointment_Day: string;
  availableTime: string;
  loggedInUser: string;
}

/** Booking made by a patient for a doctor's slot */
export interface IBooking {
  _id: string;
  P_name: string;
  Appointment_id: string;
  Appointment_Date: string;
  availableTime: string;
  Appointment_Day: string;
  D_name: string;
  isApproved: boolean;
}

/** User record from the admin dashboard */
export interface IUserRecord {
  _id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  isDoctor: boolean;
  Dr_type: string;
}

/** Doctor search result with available slots */
export interface IDoctorResult {
  username: string;
  email: string;
  Dr_type: string;
  slots: ISlot[];
}
