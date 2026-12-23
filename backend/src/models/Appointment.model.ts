import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export const APPOINTMENT_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Cancelled',
  'Completed',
  'No-show',
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface IStatusHistoryEntry {
  status: AppointmentStatus;
  changedBy: Types.ObjectId;
  changedByRole: 'patient' | 'doctor' | 'manager';
  note?: string;
  changedAt: Date;
}

export interface ICancellationInfo {
  cancelledBy?: Types.ObjectId;
  cancelledByRole?: 'patient' | 'doctor' | 'manager';
  reason?: string;
  cancelledAt?: Date;
}

export interface IAppointment extends Document {
  bookingReference: string;
  patient: Types.ObjectId;
  doctor: Types.ObjectId;
  appointmentDate: string; // YYYY-MM-DD (clinic local date)
  startTime: string;       // HH:mm
  endTime: string;         // HH:mm
  status: AppointmentStatus;
  reason?: string;
  rejectionReason?: string;
  cancellationInfo?: ICancellationInfo;
  statusHistory: IStatusHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const statusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    changedByRole: {
      type: String,
      enum: ['patient', 'doctor', 'manager'],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const appointmentSchema = new Schema<IAppointment>(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: 'DoctorProfile',
      required: true,
      index: true,
    },
    appointmentDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Appointment date must be in YYYY-MM-DD format'],
      index: true,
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
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'Pending',
      required: true,
      index: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Reason cannot exceed 400 characters'],
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Rejection reason cannot exceed 300 characters'],
    },
    cancellationInfo: {
      cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' },
      cancelledByRole: { type: String, enum: ['patient', 'doctor', 'manager'] },
      reason: { type: String, trim: true, maxlength: 300 },
      cancelledAt: { type: Date },
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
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

// Prevent double-booking on active (Pending/Approved) slots at database level
appointmentSchema.index(
  { doctor: 1, appointmentDate: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['Pending', 'Approved'] },
    },
  }
);

appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1, status: 1 });

export const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ||
  mongoose.model<IAppointment>('Appointment', appointmentSchema);
