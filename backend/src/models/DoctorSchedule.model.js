import mongoose, { Schema } from "mongoose";
const breakPeriodSchema = new Schema(
  {
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "Start time must be in HH:mm format"]
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "End time must be in HH:mm format"]
    }
  },
  { _id: false }
);
const doctorScheduleSchema = new Schema(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true
    },
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "Start time must be in HH:mm format"]
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "End time must be in HH:mm format"]
    },
    breakPeriods: {
      type: [breakPeriodSchema],
      default: []
    },
    appointmentDurationMinutes: {
      type: Number,
      required: true,
      min: 10,
      max: 120,
      default: 30
    },
    maxAppointmentsPerDay: {
      type: Number,
      min: 1,
      max: 60,
      default: null
    },
    isActive: {
      type: Boolean,
      default: true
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
doctorScheduleSchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: true });
const DoctorSchedule = mongoose.models.DoctorSchedule || mongoose.model("DoctorSchedule", doctorScheduleSchema);
export {
  DoctorSchedule
};
