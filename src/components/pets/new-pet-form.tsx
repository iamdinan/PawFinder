"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, MapPin, PawPrint, Phone, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ImageUpload,
  type UploadedImageValue,
} from "@/components/pets/image-upload";
import { createPost, type CreatePostState } from "@/actions/posts";

const INITIAL_STATE: CreatePostState = {};

const emptySubscribe = () => () => {};

function useTodayIsoDate(): string {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => new Date().toLocaleDateString("en-CA"),
    () => "",
  );
}

/**
 * Client form for reporting a missing cat or dog via the createPost Server Action.
 */
export function NewPetForm() {
  const router = useRouter();
  const [state, formAction, isPending] = React.useActionState(
    createPost,
    INITIAL_STATE,
  );
  const [species, setSpecies] = React.useState<"dog" | "cat">("dog");
  const [contactPhone, setContactPhone] = React.useState("");
  const [uploadedImage, setUploadedImage] =
    React.useState<UploadedImageValue | null>(() =>
      state.values?.imageUrl && state.values?.imageFileId
        ? { url: state.values.imageUrl, fileId: state.values.imageFileId }
        : null,
    );
  const [isUploadingImage, setIsUploadingImage] = React.useState(false);
  const maxDate = useTodayIsoDate();

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b bg-secondary/40 pb-4">
        <CardTitle className="font-heading text-2xl font-bold">
          Report a Missing Pet
        </CardTitle>
        <CardDescription>
          Share key details so neighbors can help spot and reunite your pet.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-8 pt-2">
          {state.error && (
            <div
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <p className="font-medium">Unable to submit:</p>
              <p>{state.error}</p>
            </div>
          )}

          <FormSection
            step={1}
            icon={PawPrint}
            title="About your pet"
            description="The basics people will look for."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pet-name">Pet Name</Label>
                <Input
                  id="pet-name"
                  name="petName"
                  required
                  defaultValue={state.values?.petName ?? ""}
                  aria-invalid={Boolean(state.fieldErrors?.petName?.length)}
                  placeholder="e.g. Bella"
                />
                {state.fieldErrors?.petName?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.petName[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pet-species">Species</Label>
                <input type="hidden" name="species" value={species} />
                <Select
                  value={species}
                  onValueChange={(value) => {
                    if (value === "dog" || value === "cat") {
                      setSpecies(value);
                    }
                  }}
                >
                  <SelectTrigger id="pet-species" className="w-full">
                    <SelectValue placeholder="Select species" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dog">Dog</SelectItem>
                    <SelectItem value="cat">Cat</SelectItem>
                  </SelectContent>
                </Select>
                {state.fieldErrors?.species?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.species[0]}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pet-breed">Breed (optional)</Label>
                <Input
                  id="pet-breed"
                  name="breed"
                  defaultValue={state.values?.breed ?? ""}
                  aria-invalid={Boolean(state.fieldErrors?.breed?.length)}
                  placeholder="e.g. Labrador Mix"
                />
                {state.fieldErrors?.breed?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.breed[0]}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pet-description">Description</Label>
              <Textarea
                id="pet-description"
                name="description"
                required
                rows={4}
                defaultValue={state.values?.description ?? ""}
                aria-invalid={Boolean(state.fieldErrors?.description?.length)}
                placeholder="Color/markings, collar color, temperament, microchip status..."
              />
              {state.fieldErrors?.description?.[0] && (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.description[0]}
                </p>
              )}
            </div>
          </FormSection>

          <FormSection
            step={2}
            icon={MapPin}
            title="Last seen"
            description="Where and when your pet was last spotted."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="last-seen-location">Last Seen Location</Label>
                <Input
                  id="last-seen-location"
                  name="lastSeenLocation"
                  required
                  defaultValue={state.values?.lastSeenLocation ?? ""}
                  aria-invalid={Boolean(
                    state.fieldErrors?.lastSeenLocation?.length,
                  )}
                  placeholder="e.g. Elm Street Park"
                />
                {state.fieldErrors?.lastSeenLocation?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.lastSeenLocation[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="last-seen-date">Last Seen Date</Label>
                <Input
                  id="last-seen-date"
                  name="lastSeenDate"
                  type="date"
                  max={maxDate || undefined}
                  defaultValue={state.values?.lastSeenDate ?? ""}
                  aria-invalid={Boolean(
                    state.fieldErrors?.lastSeenDate?.length,
                  )}
                  required
                />
                {state.fieldErrors?.lastSeenDate?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.lastSeenDate[0]}
                  </p>
                )}
              </div>
            </div>
          </FormSection>

          <FormSection
            step={3}
            icon={Phone}
            title="Contact details"
            description="Shown on the listing so people can reach you."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Contact Name</Label>
                <Input
                  id="contact-name"
                  name="contactName"
                  required
                  defaultValue={state.values?.contactName ?? ""}
                  aria-invalid={Boolean(state.fieldErrors?.contactName?.length)}
                  placeholder="e.g. Maya Lin"
                />
                {state.fieldErrors?.contactName?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.contactName[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-phone">Contact Phone (10 digits)</Label>
                <Input
                  id="contact-phone"
                  name="contactPhone"
                  type="tel"
                  inputMode="numeric"
                  pattern="\d{10}"
                  minLength={10}
                  maxLength={10}
                  required
                  value={contactPhone}
                  onChange={(e) =>
                    setContactPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  title="Phone number must be exactly 10 digits (0-9 only)"
                  aria-invalid={Boolean(
                    state.fieldErrors?.contactPhone?.length,
                  )}
                  placeholder="e.g. 5552348910"
                />
                {state.fieldErrors?.contactPhone?.[0] && (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.contactPhone[0]}
                  </p>
                )}
              </div>
            </div>
          </FormSection>

          <FormSection
            step={4}
            icon={Camera}
            title="Photo"
            description="A clear, recent photo helps people recognize your pet."
          >
            <input
              type="hidden"
              name="imageUrl"
              value={uploadedImage?.url ?? ""}
            />
            <input
              type="hidden"
              name="imageFileId"
              value={uploadedImage?.fileId ?? ""}
            />

            <ImageUpload
              value={uploadedImage}
              onChange={setUploadedImage}
              onUploadingChange={setIsUploadingImage}
              error={
                state.fieldErrors?.imageUrl?.[0] ??
                state.fieldErrors?.imageFileId?.[0]
              }
              disabled={isPending}
            />
          </FormSection>

          <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isPending || isUploadingImage}
              onClick={() => router.push("/home")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={isPending || isUploadingImage}
            >
              {isPending ? "Posting..." : "Post Missing Pet"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface FormSectionProps {
  step: number;
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
}

function FormSection({
  step,
  icon: Icon,
  title,
  description,
  children,
}: FormSectionProps) {
  return (
    <fieldset className="grid gap-4 md:grid-cols-[200px_1fr] md:gap-8">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </span>
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Step {step}
          </p>
          <p className="font-semibold">{title}</p>
          <p className="mt-0.5 hidden text-xs text-muted-foreground md:block">
            {description}
          </p>
        </div>
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </fieldset>
  );
}
