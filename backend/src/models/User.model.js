import mongoose, { Schema } from "mongoose";
const USER_ROLES = ["patient", "doctor", "manager"];
const ACCOUNT_STATUSES = ["active", "inactive"];
const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"]
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "patient",
      required: true,
      index: true
    },
    accountStatus: {
      type: String,
      enum: ACCOUNT_STATUSES,
      default: "active",
      required: true,
      index: true
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
      select: false
    },
    resetPasswordExpiresAt: {
      type: Date,
      default: null,
      select: false
    },
    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const cleaned = { ...ret };
        delete cleaned.passwordHash;
        delete cleaned.resetPasswordTokenHash;
        delete cleaned.resetPasswordExpiresAt;
        delete cleaned.__v;
        return cleaned;
      }
    }
  }
);
userSchema.index({ role: 1, accountStatus: 1 });
const User = mongoose.models.User || mongoose.model("User", userSchema);
export {
  ACCOUNT_STATUSES,
  USER_ROLES,
  User
};
