import { expect, test } from "@playwright/test";
import { z } from "zod";

import { addCommentSchema, createPostSchema } from "@/lib/validation";

// Browser-less tests: no `page` fixture is used, so Chromium never starts.

const today = new Date().toISOString().slice(0, 10);

const validPost = {
  petName: "Buddy",
  species: "dog",
  description: "Brown labrador with a red collar",
  lastSeenLocation: "Central Park",
  lastSeenDate: today,
  contactName: "Alex",
  contactPhone: "0712345678",
  imageUrl: "https://ik.imagekit.io/demo/pawfinder/buddy.jpg",
  imageFileId: "file_123",
};

// Returns the error messages for one field, or [] if the input passed.
function postErrors(input: object, field: keyof typeof validPost) {
  const result = createPostSchema.safeParse(input);
  if (result.success) return [];
  return z.flattenError(result.error).fieldErrors[field] ?? [];
}

test.describe("createPostSchema", () => {
  test("accepts a valid post", () => {
    expect(createPostSchema.safeParse(validPost).success).toBe(true);
  });

  test("rejects a phone number with letters", () => {
    expect(
      postErrors({ ...validPost, contactPhone: "07123abcde" }, "contactPhone")
    ).toContain("Phone number can only contain digits (0-9)");
  });

  test("rejects a phone number that is not 10 digits", () => {
    expect(
      postErrors({ ...validPost, contactPhone: "07123" }, "contactPhone")
    ).toContain("Phone number must be exactly 10 digits");
  });

  test("rejects a last seen date in the future", () => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);

    expect(
      postErrors(
        { ...validPost, lastSeenDate: nextYear.toISOString().slice(0, 10) },
        "lastSeenDate"
      )
    ).toContain("Last seen date cannot be in the future");
  });

  test("rejects an image that is not hosted on ImageKit", () => {
    expect(
      postErrors(
        { ...validPost, imageUrl: "https://example.com/buddy.jpg" },
        "imageUrl"
      )
    ).toContain("Image must be uploaded via ImageKit");
  });
});

test.describe("addCommentSchema", () => {
  test("rejects a comment that is only spaces", () => {
    const result = addCommentSchema.safeParse({ content: "   " });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(z.flattenError(result.error).fieldErrors.content).toContain(
        "Comment cannot be empty"
      );
    }
  });
});
