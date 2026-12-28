import { z } from "zod";

export const createReportSchema = z.object({
  itemId: z.string().min(1),
  reason: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(2000),
});

export const updateUserDetailsSchema = z
  .object({
    fullname: z
      .string()
      .trim()
      .min(2, "Fullname must be at least 2 characters")
      .max(100, "Fullname must be at most 100 characters")
      .optional(),
    bio: z
      .string()
      .trim()
      .max(300, "Bio must be at most 300 characters")
      .nullable()
      .optional(),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{7,20}$/, "Invalid phone number")
      .nullable()
      .optional(),
    avatar: z.string().url("Invalid avatar URL").max(2048).optional(),
  })
  .refine(
    (data) =>
      data.fullname !== undefined ||
      data.bio !== undefined ||
      data.phone !== undefined ||
      data.avatar !== undefined,
    {
      message: "At least one profile field must be provided",
    },
  );

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password is too long"),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    path: ["newPassword"],
    message: "New password must be different from current password",
  });
