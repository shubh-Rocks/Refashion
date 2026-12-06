import z from "zod";

const MAX_PHOTOS = 8;
const MIN_PHOTOS = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImageFile(file) {
  if (!file || typeof file.size !== "number") {
    return "Invalid image file";
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG, PNG, or WebP images are allowed";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "File size must be 5MB or smaller";
  }
  return null;
}

export const photoItemSchema = z.object({
  url: z.string().trim().url("Invalid photo URL"),
  fileId: z.string().trim().optional(),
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
    .min(10, "Please provide at least 10 characters").max(2000,"Description should not more than 2000 characters"),
  category: z.string().min(1, "Category is required"),
  type: z.string().min(1, "Type is required"),
  size: z.string().min(1, "Size is required"),
  condition: z.string().min(1, "Condition is required"),
  tags: z.string().optional(),
  pointsValue: z.coerce
    .number({
      invalid_type_error: "Points value is requried",
    })
    .min(100, "Points must be at least 100"),

  photos: z
    .array(photoItemSchema)
    .min(MIN_PHOTOS, `Please upload at least ${MIN_PHOTOS} photos`)
    .max(MAX_PHOTOS, `You can upload up to ${MAX_PHOTOS} photos`),
});
