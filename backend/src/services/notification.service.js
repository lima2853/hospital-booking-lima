import {
  Notification
} from "../models/Notification.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { dispatchNotificationEmail } from "./email.service.js";
async function createNotification(input) {
  const notification = await Notification.create({
    recipient: input.recipientId,
    type: input.type,
    title: input.title,
    message: input.message,
    relatedAppointment: input.relatedAppointmentId ?? null,
    isRead: false
  });
  let emailResult = null;
  if (input.sendEmail !== false) {
    const recipient = await User.findById(input.recipientId).select("email name");
    if (recipient?.email) {
      const emailPayload = {
        to: recipient.email,
        subject: input.emailSubject || `[Teranga Hospital] ${input.title}`,
        text: input.emailText || `Hello ${recipient.name},

${input.message}

Teranga Hospital`,
        ...(input.html ? { html: input.html } : {})
      };
      if (input.awaitEmail) {
        emailResult = await dispatchNotificationEmail(emailPayload);
      } else {
        void dispatchNotificationEmail(emailPayload);
      }
    }
  }
  return input.awaitEmail ? { notification, emailResult } : notification;
}
async function listUserNotifications(userId, options) {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 20));
  const filter = { recipient: userId };
  if (options.unreadOnly) {
    filter.isRead = false;
  }
  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate({
      path: "relatedAppointment",
      select: "bookingReference appointmentDate startTime status"
    }).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: userId, isRead: false })
  ]);
  return {
    notifications: items,
    unreadCount,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}
async function markNotificationAsRead(notificationId, userId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }
  return notification;
}
async function markAllNotificationsAsRead(userId) {
  const result = await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
  return { updatedCount: result.modifiedCount };
}
export {
  createNotification,
  listUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead
};
