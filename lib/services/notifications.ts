import Notification from "@/lib/models/Notification";

interface CreateNotificationParams {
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
  link?: string;
  metadata?: {
    bookingId?: string;
    doctorName?: string;
    patientName?: string;
  };
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    return await Notification.create({
      ...params,
      link: params.link || "/",
      isRead: false,
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
}

export async function createBulkNotifications(
  notifications: CreateNotificationParams[]
) {
  try {
    return await Notification.insertMany(
      notifications.map((n) => ({ ...n, link: n.link || "/", isRead: false }))
    );
  } catch (error) {
    console.error("Failed to create bulk notifications:", error);
    return null;
  }
}
