"use client";

import * as React from "react";
import Image from "next/image";
import {
  ImageKitAbortError,
  ImageKitInvalidRequestError,
  ImageKitServerError,
  ImageKitUploadNetworkError,
  upload,
} from "@imagekit/next";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface UploadedImageValue {
  url: string;
  fileId: string;
}

interface ImageUploadProps {
  value: UploadedImageValue | null;
  onChange: (value: UploadedImageValue | null) => void;
  onUploadingChange?: (uploading: boolean) => void;
  error?: string;
  disabled?: boolean;
}

const MAX_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

interface UploadAuthResponse {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
}

/**
 * Client-side ImageKit uploader that uploads directly to the /pawfinder folder.
 */
export function ImageUpload({
  value,
  onChange,
  onUploadingChange,
  error,
  disabled = false,
}: ImageUploadProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  function setUploadingState(uploading: boolean) {
    setIsUploading(uploading);
    onUploadingChange?.(uploading);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file (PNG, JPG, WebP, etc.).");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("Image must be 3 MB or smaller.");
      event.target.value = "";
      return;
    }

    setUploadingState(true);

    try {
      const authRes = await fetch("/api/upload-auth", { cache: "no-store" });
      if (!authRes.ok) {
        const body = (await authRes.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error || "Failed to get upload credentials.");
      }

      const auth = (await authRes.json()) as UploadAuthResponse;

      const result = await upload({
        file,
        fileName: file.name,
        folder: "/pawfinder",
        checks: '"file.size" <= "3mb"',
        token: auth.token,
        expire: auth.expire,
        signature: auth.signature,
        publicKey: auth.publicKey,
      });

      if (!result.url || !result.fileId) {
        throw new Error("ImageKit did not return a valid image URL.");
      }

      onChange({
        url: result.url,
        fileId: result.fileId,
      });
    } catch (err) {
      if (err instanceof ImageKitAbortError) {
        setUploadError("Upload was cancelled.");
      } else if (err instanceof ImageKitInvalidRequestError) {
        setUploadError(err.message || "Invalid upload request.");
      } else if (err instanceof ImageKitUploadNetworkError) {
        setUploadError("Network error during upload. Please try again.");
      } else if (err instanceof ImageKitServerError) {
        setUploadError("ImageKit server error. Please try again.");
      } else if (err instanceof Error) {
        setUploadError(err.message);
      } else {
        setUploadError("Failed to upload image. Please try again.");
      }
    } finally {
      setUploadingState(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleRemove() {
    setUploadError(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const displayedError = uploadError ?? error;

  return (
    <div className="space-y-2">
      <Label htmlFor="pet-photo-upload">Pet Photo</Label>

      <Input
        ref={fileInputRef}
        id="pet-photo-upload"
        type="file"
        accept="image/*"
        disabled={disabled || isUploading}
        onChange={handleFileChange}
        className="sr-only"
      />

      {value?.url ? (
        <div className="space-y-3">
          <div className="relative aspect-3/2 w-full max-w-sm overflow-hidden rounded-xl border bg-muted shadow-sm">
            <Image
              src={value.url}
              alt="Uploaded pet photo preview"
              fill
              sizes="384px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <ImagePlus className="size-4" />
                  Replace Photo
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || isUploading}
              onClick={handleRemove}
            >
              <Trash2 className="size-4" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-input bg-muted/40 px-6 py-10 text-center transition-colors outline-none hover:border-primary/50 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-background text-primary shadow-sm ring-1 ring-foreground/10">
            {isUploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImagePlus className="size-5" />
            )}
          </span>
          <span className="text-sm font-medium">
            {isUploading ? "Uploading photo..." : "Upload Pet Photo"}
          </span>
          <span className="text-xs text-muted-foreground">
            JPG, PNG, or WebP · max 3 MB
          </span>
        </button>
      )}

      {displayedError && (
        <p role="alert" className="text-xs text-destructive">
          {displayedError}
        </p>
      )}
    </div>
  );
}
