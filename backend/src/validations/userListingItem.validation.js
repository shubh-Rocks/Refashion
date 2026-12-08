import { z } from "zod";

const imageKitPhotoSchema = z.object({
  url: z
    .string()
    .trim()
    .url("Valid image URL is required")
    .refine(
      (val) =>
        !process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ||
        val.startsWith(process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT),
      {
        message: "Image URL must belong to your ImageKit endpoint",
      },
    ),
  fileId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1).optional(),
});

export const createListingSchema = z.object({
  userId: z.string().trim().min(1, "User ID is required"),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be under 100 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters ")
    .max(2000, "description should not more than 2000 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  type: z.string().min(1, "Type is required"),
  condition: z.string().min(1, "Condition is required"),
  size: z.string().min(1, "Size is required"),
  pointsValue: z.coerce
    .number({
      invalid_type_error: "Points value is requried",
    })
    .min(100, "Points must be at least 100"),

  photos: z
    .array(imageKitPhotoSchema)
    .min(3, "At least 3 photo is required")
    .max(8, "Maximum 8 photos allowed"),
});
