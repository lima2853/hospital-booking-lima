import mongoose, { Schema } from "mongoose";
const DOCTOR_AVAILABILITY_STATUSES = ["available", "unavailable"];
const doctorProfileSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    specialty: {
      type: String,
      required: [true, "Specialty is required"],
      trim: true,
      index: true,
      maxlength: [100, "Specialty cannot exceed 100 characters"]
    },
    qualifications: {
      type: String,
      required: [true, "Qualifications are required"],
      trim: true,
      maxlength: [200, "Qualifications cannot exceed 200 characters"]
    },
    yearsOfExperience: {
      type: Number,
      required: true,
      min: [0, "Years of experience cannot be negative"],
      max: [70, "Years of experience cannot exceed 70"],
      default: 5
    },
    bio: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Bio cannot exceed 1000 characters"]
    },
    consultationDurationMinutes: {
      type: Number,
      required: true,
      min: [10, "Minimum consultation duration is 10 minutes"],
      max: [120, "Maximum consultation duration is 120 minutes"],
      default: 30
    },
    availabilityStatus: {
      type: String,
      enum: DOCTOR_AVAILABILITY_STATUSES,
      default: "available",
      index: true
    },
    accountStatus: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: ""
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
doctorProfileSchema.index({ specialty: 1, availabilityStatus: 1, accountStatus: 1 });
const DoctorProfile = mongoose.models.DoctorProfile || mongoose.model("DoctorProfile", doctorProfileSchema);
export {
  DOCTOR_AVAILABILITY_STATUSES,
  DoctorProfile
};
