import mongoose, { Schema } from "mongoose";
const NOTIFICATION_TYPES = [
  "appointment_requested",
  "appointment_approved",
  "appointment_rejected",
  "appointment_cancelled",
  "appointment_completed",
  "appointment_no_show",
  "appointment_reminder",
  "schedule_updated"
];
const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    relatedAppointment: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
      default: null
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const cleaned = { ...ret };
        delete cleaned.__v;
        return cleaned;
      }
    }
  }
);
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
const Notification = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
export {
  NOTIFICATION_TYPES,
  Notification
};
