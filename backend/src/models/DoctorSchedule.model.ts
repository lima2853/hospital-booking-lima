import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export interface IBreakPeriod {
  startTime: string;
  endTime: string;
}

export interface IDoctorSchedule extends Document {
  doctor: Types.ObjectId;
  dayOfWeek: number; // 0 (Sunday) through 6 (Saturday)
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  breakPeriods: IBreakPeriod[];
  appointmentDurationMinutes: number;
  maxAppointmentsPerDay?: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const breakPeriodSchema = new Schema<IBreakPeriod>(
  {
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:mm format'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:mm format'],
    },
  },
  { _id: false }
);

const doctorScheduleSchema = new Schema<IDoctorSchedule>(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: 'DoctorProfile',
      required: true,
    },
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:mm format'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'End time must be in HH:mm format'],
    },
    breakPeriods: {
      type: [breakPeriodSchema],
      default: [],
    },
    appointmentDurationMinutes: {
      type: Number,
      required: true,
      min: 10,
      max: 120,
      default: 30,
    },
    maxAppointmentsPerDay: {
      type: Number,
      min: 1,
      max: 60,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const cleaned = { ...ret } as Record<string, unknown>;
        delete cleaned.__v;
        return cleaned;
      },
    },
  }
);

doctorScheduleSchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: true });

export const DoctorSchedule: Model<IDoctorSchedule> =
  mongoose.models.DoctorSchedule ||
  mongoose.model<IDoctorSchedule>('DoctorSchedule', doctorScheduleSchema);
