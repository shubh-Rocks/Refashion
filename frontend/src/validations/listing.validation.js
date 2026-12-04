import z from "zod";

const MAX_PHOTOS = 8;
const MIN_PHOTOS = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const photoItemSchema = z.object({
  file: z
    .any()
    .refine((file) => file && typeof file.size === "number", {
      message: "Invalid image file",
    })
    .refine((file) => ALLOWED_IMAGE_TYPES.includes(file.type), {
      message: "Only JPG,PNG,or WebP images are allowed",
    })
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: "File size maximum 5MB or smaller",
    }),

  previewUrl: z.string().optional(),
});

export const listingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be under 100 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters"),
  category: z.string().min(1, "Category is required"),
  type: z.string().min(1, "Type is required"),
  size: z.string().min(1, "Size is required"),
  condition: z.string().min(1, "Condition is required"),
  tags: z.string().optional(),
  pointsValue: z.coerce
    .number({
      invalid_type_error: "points value is requried",
    })
    .min(100, "Points must be at least 100"),

  photos: z
    .array(photoItemSchema)
    .min(MIN_PHOTOS, `Please upload at least ${MIN_PHOTOS} photos`)
    .max(MAX_PHOTOS, `You can upload up to ${MAX_PHOTOS} photos`),
});
