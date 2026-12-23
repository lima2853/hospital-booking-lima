import mongoose, { Schema, type Document, type Model, type Types } from 'mongoose';

export const PATIENT_GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'] as const;
export type PatientGender = (typeof PATIENT_GENDERS)[number];

export interface IPatientProfile extends Document {
  user: Types.ObjectId;
  phone: string;
  dateOfBirth?: string | null;
  gender?: PatientGender;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

const patientProfileSchema = new Schema<IPatientProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
    dateOfBirth: {
      type: String,
      default: null,
    },
    gender: {
      type: String,
      enum: PATIENT_GENDERS,
      default: 'prefer_not_to_say',
    },
    address: {
      type: String,
      trim: true,
      default: '',
      maxlength: [250, 'Address cannot exceed 250 characters'],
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

export const PatientProfile: Model<IPatientProfile> =
  mongoose.models.PatientProfile ||
  mongoose.model<IPatientProfile>('PatientProfile', patientProfileSchema);
