import { z } from "zod";

import { z } from "zod";

const optionalTrimmed = (min, max, label) =>
  z.preprocess(
    (val) => {
      if (typeof val !== "string") return val;
      const t = val.trim();
      return t === "" ? undefined : t;
    },
    z
      .string()
      .min(min, `${label} must be at least ${min} characters`)
      .max(max, `${label} must be at most ${max} characters`)
      .optional(),
  );

export const profileUpdateSchema = z
  .object({
    fullname: optionalTrimmed(2, 100, "Full name"),
    bio: optionalTrimmed(1, 300, "Bio"),
    phone: z.preprocess(
      (val) => {
        if (typeof val !== "string") return val;
        const t = val.trim();
        return t === "" ? undefined : t;
      },
      z
        .string()
        .regex(/^[0-9+\-\s()]{7,20}$/, "Enter a valid phone number")
        .optional(),
    ),
  })
  .refine(
    (data) =>
      data.fullname !== undefined ||
      data.bio !== undefined ||
      data.phone !== undefined,
    { message: "Update at least one field" },
  );

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: "Current password is required" })
      .min(1, "Current password cannot be empty"),
    newPassword: z
      .string({ required_error: "New password is required" })
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password must be at most 128 characters")
      .regex(/[A-Z]/, "Must contain at least 1 uppercase letter")
      .regex(/[a-z]/, "Must contain at least 1 lowercase letter")
      .regex(/[0-9]/, "Must contain at least 1 number"),
    confirmPassword: z
      .string({ required_error: "Confirm password is required" })
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "New password must be different from your current password",
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
