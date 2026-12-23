import mongoose, { Schema } from "mongoose";
const PATIENT_GENDERS = ["male", "female", "other", "prefer_not_to_say"];
const patientProfileSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: [30, "Phone number cannot exceed 30 characters"]
    },
    dateOfBirth: {
      type: String,
      default: null
    },
    gender: {
      type: String,
      enum: PATIENT_GENDERS,
      default: "prefer_not_to_say"
    },
    address: {
      type: String,
      trim: true,
      default: "",
      maxlength: [250, "Address cannot exceed 250 characters"]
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
const PatientProfile = mongoose.models.PatientProfile || mongoose.model("PatientProfile", patientProfileSchema);
export {
  PATIENT_GENDERS,
  PatientProfile
};
