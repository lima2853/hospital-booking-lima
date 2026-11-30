import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export const DOCTOR_AVAILABILITY_STATUSES = ['available', 'unavailable'] as const;
export type DoctorAvailabilityStatus = (typeof DOCTOR_AVAILABILITY_STATUSES)[number];

export interface IDoctorProfile extends Document {
  user: Types.ObjectId;
  specialty: string;
  qualifications: string;
  yearsOfExperience: number;
  bio: string;
  consultationDurationMinutes: number;
  availabilityStatus: DoctorAvailabilityStatus;
  accountStatus: 'active' | 'inactive';
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const doctorProfileSchema = new Schema<IDoctorProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialty: {
      type: String,
      required: [true, 'Specialty is required'],
      trim: true,
      index: true,
      maxlength: [100, 'Specialty cannot exceed 100 characters'],
    },
    qualifications: {
      type: String,
      required: [true, 'Qualifications are required'],
      trim: true,
      maxlength: [200, 'Qualifications cannot exceed 200 characters'],
    },
    yearsOfExperience: {
      type: Number,
      required: true,
      min: [0, 'Years of experience cannot be negative'],
      max: [70, 'Years of experience cannot exceed 70'],
      default: 5,
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
    },
    consultationDurationMinutes: {
      type: Number,
      required: true,
      min: [10, 'Minimum consultation duration is 10 minutes'],
      max: [120, 'Maximum consultation duration is 120 minutes'],
      default: 30,
    },
    availabilityStatus: {
      type: String,
      enum: DOCTOR_AVAILABILITY_STATUSES,
      default: 'available',
      index: true,
    },
    accountStatus: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
      index: true,
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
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

doctorProfileSchema.index({ specialty: 1, availabilityStatus: 1, accountStatus: 1 });

export const DoctorProfile: Model<IDoctorProfile> =
  mongoose.models.DoctorProfile ||
  mongoose.model<IDoctorProfile>('DoctorProfile', doctorProfileSchema);
