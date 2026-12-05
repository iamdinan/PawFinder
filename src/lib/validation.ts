import { z } from "zod";

// Shared Zod schemas. Kept out of "use server" files (which may only export
// async functions) so both Server Actions and tests can import them.

export const createPostSchema = z.object({
  petName: z.string().trim().min(1, "Pet name is required").max(100),
  species: z.enum(["dog", "cat"], {
    error: "Please select dog or cat",
  }),
  breed: z.string().trim().max(100).optional(),
  description: z.string().trim().min(1, "Description is required").max(2000),
  lastSeenLocation: z
    .string()
    .trim()
    .min(1, "Last seen location is required")
    .max(200),
  lastSeenDate: z
    .string()
    .min(1, "Last seen date is required")
    .transform((val) => new Date(val))
    .refine((date) => !Number.isNaN(date.getTime()), {
      message: "Please enter a valid date",
    })
    .refine(
      (date) => {
        // Allow up to the furthest ahead local timezone (UTC+14) for "today"
        const maxAllowedDate = new Date(Date.now() + 14 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10);
        return date.toISOString().slice(0, 10) <= maxAllowedDate;
      },
      {
        message: "Last seen date cannot be in the future",
      }
    ),
  contactName: z
    .string()
    .trim()
    .min(1, "Contact name is required")
    .max(100),
  contactPhone: z
    .string()
    .trim()
    .regex(/^\d+$/, "Phone number can only contain digits (0-9)")
    .length(10, "Phone number must be exactly 10 digits"),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Please upload a pet photo")
    .url("Please upload a valid pet photo")
    .refine(
      (val) => {
        try {
          return new URL(val).hostname === "ik.imagekit.io";
        } catch {
          return false;
        }
      },
      { message: "Image must be uploaded via ImageKit" }
    ),
  imageFileId: z.string().trim().min(1, "Please upload a pet photo"),
});

export const addCommentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(1000),
});

export const uuidSchema = z.uuid("Invalid post ID");
