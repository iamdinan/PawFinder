"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { auth } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  addCommentSchema,
  createPostSchema,
  uuidSchema,
} from "@/lib/validation";

export type CreatePostField =
  | "petName"
  | "species"
  | "breed"
  | "description"
  | "lastSeenLocation"
  | "lastSeenDate"
  | "contactName"
  | "contactPhone"
  | "imageUrl"
  | "imageFileId";

export type CreatePostValues = Partial<Record<CreatePostField, string>>;

export type CreatePostState = {
  error?: string;
  fieldErrors?: Partial<Record<CreatePostField, string[]>>;
  values?: CreatePostValues;
};

export type AddCommentState = {
  error?: string;
  success?: boolean;
  fieldErrors?: Partial<Record<"content", string[]>>;
};

export async function createPost(
  _prevState: CreatePostState,
  formData: FormData
): Promise<CreatePostState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user.id) {
    return {
      error: "You must be signed in to report a missing pet.",
    };
  }

  const rateLimit = await checkRateLimit(
    `create-post:${session.user.id}`,
    5,
    3600
  );

  if (!rateLimit.allowed) {
    return {
      error:
        "You have reached the limit for reporting missing pets. Please try again later.",
    };
  }

  const rawValues: CreatePostValues = {
    petName: String(formData.get("petName") ?? ""),
    species: String(formData.get("species") ?? "dog"),
    breed: String(formData.get("breed") ?? ""),
    description: String(formData.get("description") ?? ""),
    lastSeenLocation: String(formData.get("lastSeenLocation") ?? ""),
    lastSeenDate: String(formData.get("lastSeenDate") ?? ""),
    contactName: String(formData.get("contactName") ?? ""),
    contactPhone: String(formData.get("contactPhone") ?? ""),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    imageFileId: String(formData.get("imageFileId") ?? ""),
  };

  const parsed = createPostSchema.safeParse({
    petName: rawValues.petName,
    species: rawValues.species,
    breed: rawValues.breed || undefined,
    description: rawValues.description,
    lastSeenLocation: rawValues.lastSeenLocation,
    lastSeenDate: rawValues.lastSeenDate,
    contactName: rawValues.contactName,
    contactPhone: rawValues.contactPhone,
    imageUrl: rawValues.imageUrl,
    imageFileId: rawValues.imageFileId,
  });

  if (!parsed.success) {
    const { fieldErrors, formErrors } = z.flattenError(parsed.error);
    const allMessages = [
      ...formErrors,
      ...Object.values(fieldErrors).flat().filter(Boolean),
    ];
    return {
      error: allMessages.join(" • ") || "Validation failed.",
      fieldErrors,
      values: rawValues,
    };
  }

  const data = parsed.data;
  let createdId: string;

  try {
    const [created] = await db
      .insert(posts)
      .values({
        petName: data.petName,
        species: data.species,
        breed: data.breed || null,
        description: data.description,
        lastSeenLocation: data.lastSeenLocation,
        lastSeenDate: data.lastSeenDate,
        contactInfo: `${data.contactName} — ${data.contactPhone}`,
        imageUrl: data.imageUrl,
        imageFileId: data.imageFileId,
        userId: session.user.id,
      })
      .returning({ id: posts.id });

    createdId = created.id;
  } catch (error) {
    console.error("Failed to create post:", error);
    return {
      error: "Failed to save the post. Please try again.",
      values: rawValues,
    };
  }

  revalidatePath("/");
  revalidatePath("/home");
  redirect(`/posts/${createdId}`);
}

export async function markPostAsFound(
  postId: string
): Promise<{ error?: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user.id) {
    return { error: "You must be signed in to update this post." };
  }

  const parsedId = uuidSchema.safeParse(postId);
  if (!parsedId.success) {
    return { error: "Invalid post ID." };
  }

  try {
    const existingPost = await db.query.posts.findFirst({
      where: eq(posts.id, parsedId.data),
      columns: { id: true, userId: true },
    });

    if (!existingPost) {
      return { error: "Post not found." };
    }

    const isOwner = Boolean(
      session?.user.id &&
        existingPost.userId &&
        existingPost.userId === session.user.id
    );
    if (!isOwner) {
      return { error: "Only the post owner can mark this pet as found." };
    }

    const [updated] = await db
      .update(posts)
      .set({
        status: "found",
        updatedAt: new Date(),
      })
      .where(
        and(eq(posts.id, parsedId.data), eq(posts.userId, session.user.id))
      )
      .returning({ id: posts.id });

    if (!updated) {
      return { error: "Post not found." };
    }
  } catch (error) {
    console.error("Failed to mark post as found:", error);
    return { error: "Failed to update post status. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/home");
  revalidatePath(`/posts/${parsedId.data}`);
  return {};
}

export async function addComment(
  postId: string,
  _prevState: AddCommentState,
  formData: FormData
): Promise<AddCommentState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user.id) {
    return { error: "You must be signed in to post a comment." };
  }

  const rateLimit = await checkRateLimit(
    `add-comment:${session.user.id}`,
    10,
    300
  );

  if (!rateLimit.allowed) {
    return {
      error:
        "You are commenting too quickly. Please wait a few minutes and try again.",
    };
  }

  const parsedId = uuidSchema.safeParse(postId);
  if (!parsedId.success) {
    return { error: "Invalid post ID." };
  }

  const parsed = addCommentSchema.safeParse({
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the errors below.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const existingPost = await db.query.posts.findFirst({
      where: eq(posts.id, parsedId.data),
      columns: { id: true },
    });

    if (!existingPost) {
      return { error: "Post not found." };
    }

    await db.insert(comments).values({
      postId: parsedId.data,
      userId: session.user.id,
      authorName: session.user.name,
      content: parsed.data.content,
    });
  } catch (error) {
    console.error("Failed to add comment:", error);
    return { error: "Failed to post comment. Please try again." };
  }

  revalidatePath(`/posts/${parsedId.data}`);
  revalidatePath("/");
  revalidatePath("/home");
  return { success: true };
}
