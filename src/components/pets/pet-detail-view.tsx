"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { PetStatusBadge } from "@/components/pets/pet-status-badge";
import { SpeciesIcon } from "@/components/pets/species-icon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  addComment,
  markPostAsFound,
  type AddCommentState,
} from "@/actions/posts";
import type { Comment, Post } from "@/db/schema";
import { formatDate, getInitials } from "@/lib/format";

interface PetDetailViewProps {
  post: Post & { comments: Comment[] };
  isOwner: boolean;
  currentUserName: string | null;
}

const INITIAL_COMMENT_STATE: AddCommentState = {};

/** Pulls a dialable phone number out of "Name — 0712345678". */
function parseContact(contactInfo: string) {
  const match = contactInfo.match(/^(.*?)\s*[—-]\s*(\+?\d[\d\s]{6,})$/);
  if (!match) return { name: null, phone: null };
  return { name: match[1] || null, phone: match[2].replace(/\s/g, "") };
}

/**
 * Interactive pet detail view wired to Server Actions for status updates and
 * comments. Client Component: it uses hooks (useActionState, useTransition)
 * and event handlers.
 */
export function PetDetailView({
  post,
  isOwner,
  currentUserName,
}: PetDetailViewProps) {
  const [isMarkingFound, startMarkFoundTransition] = React.useTransition();
  const [markFoundError, setMarkFoundError] = React.useState<string | null>(
    null,
  );

  const boundAddComment = addComment.bind(null, post.id);
  const [commentState, commentAction, isPostingComment] = React.useActionState(
    boundAddComment,
    INITIAL_COMMENT_STATE,
  );
  const commentFormRef = React.useRef<HTMLFormElement>(null);

  React.useEffect(() => {
    if (commentState.success) {
      commentFormRef.current?.reset();
      toast.success("Thanks! Your sighting was posted.");
    }
  }, [commentState]);

  function handleMarkAsFound() {
    setMarkFoundError(null);
    startMarkFoundTransition(async () => {
      const result = await markPostAsFound(post.id);
      if (result.error) {
        setMarkFoundError(result.error);
        toast.error(result.error);
      } else {
        toast.success(`Wonderful news — ${post.petName} is marked as found!`);
      }
    });
  }

  const contact = parseContact(post.contactInfo);
  const altText = post.breed
    ? `${post.petName}, a ${post.breed}`
    : `${post.petName}, a ${post.species}`;

  return (
    // Mobile order: photo → facts/contact → description & sightings.
    // Desktop: photo + description/sightings on the left, sticky facts on the right.
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl lg:col-start-1 lg:row-start-1 bg-muted shadow-sm ring-1 ring-foreground/10">
        <Image
          src={post.imageUrl}
          alt={altText}
          fill
          sizes="(min-width: 1024px) 640px, 100vw"
          loading="eager"
          className="object-cover"
        />
        <PetStatusBadge
          status={post.status}
          className="absolute top-4 left-4 h-6 px-2.5 text-sm"
        />
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
        <Card>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground capitalize">
                <SpeciesIcon species={post.species} className="size-3.5" />
                {post.species}
              </span>
              <h1 className="text-3xl font-bold">{post.petName}</h1>
              {post.breed && (
                <p className="text-muted-foreground">{post.breed}</p>
              )}
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex gap-3">
                <dt className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <MapPin className="size-4" />
                  <span className="sr-only">Last seen location</span>
                </dt>
                <dd>
                  <p className="text-xs text-muted-foreground">Last seen at</p>
                  <p className="font-medium">{post.lastSeenLocation}</p>
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Calendar className="size-4" />
                  <span className="sr-only">Last seen date</span>
                </dt>
                <dd>
                  <p className="text-xs text-muted-foreground">Last seen on</p>
                  <p className="font-medium">{formatDate(post.lastSeenDate)}</p>
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Clock className="size-4" />
                  <span className="sr-only">Posted</span>
                </dt>
                <dd>
                  <p className="text-xs text-muted-foreground">Posted on</p>
                  <p className="font-medium">{formatDate(post.createdAt)}</p>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="bg-secondary/50">
          <CardHeader>
            <CardTitle>Seen {post.petName}?</CardTitle>
            <CardDescription>
              Contact the owner directly, or leave a sighting below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5 text-sm">
              {contact.name ? (
                <>
                  <p className="flex items-center gap-2">
                    <User className="size-4 text-muted-foreground" />
                    {contact.name}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="size-4 text-muted-foreground" />
                    {contact.phone}
                  </p>
                </>
              ) : (
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-muted-foreground" />
                  {post.contactInfo}
                </p>
              )}
            </div>
            {contact.phone && (
              <Button
                className="w-full"
                variant="outline"
                nativeButton={false}
                render={<a href={`tel:${contact.phone}`} />}
              >
                <Phone className="size-4" />
                Call owner
              </Button>
            )}
          </CardContent>
        </Card>

        {post.status === "missing" && isOwner && (
          <Card>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Is {post.petName} back home? Let the community know.
              </p>
              {markFoundError && (
                <p
                  role="alert"
                  className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  {markFoundError}
                </p>
              )}
              <Button
                className="w-full bg-success text-success-foreground hover:bg-success/90"
                size="lg"
                disabled={isMarkingFound}
                onClick={handleMarkAsFound}
              >
                <CheckCircle2 className="size-4" />
                {isMarkingFound ? "Updating..." : "Mark as Found"}
              </Button>
            </CardContent>
          </Card>
        )}
      </aside>

      <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
        <section aria-labelledby="about-title" className="space-y-3">
          <h2 id="about-title" className="text-xl font-semibold">
            Description
          </h2>
          <p className="leading-relaxed whitespace-pre-line text-foreground/90">
            {post.description}
          </p>
        </section>

        <Separator />

        <section aria-label="Community comments" className="space-y-6">
          <h2 className="text-xl font-semibold">
            Sightings &amp; Comments ({post.comments.length})
          </h2>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Add a Sighting or Comment
              </CardTitle>
              <CardDescription>
                Share any updates or sightings to help reunite {post.petName}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {currentUserName ? (
                <form
                  ref={commentFormRef}
                  action={commentAction}
                  className="space-y-4"
                >
                  {commentState.error && (
                    <p
                      role="alert"
                      className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
                    >
                      {commentState.error}
                    </p>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="comment-content">Comment</Label>
                    <Textarea
                      id="comment-content"
                      name="content"
                      required
                      rows={3}
                      placeholder="Share where and when you saw this pet..."
                    />
                    {commentState.fieldErrors?.content?.[0] && (
                      <p className="text-xs text-destructive">
                        {commentState.fieldErrors.content[0]}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                      Posting as{" "}
                      <span className="font-medium text-foreground">
                        {currentUserName}
                      </span>
                    </p>
                    <Button type="submit" disabled={isPostingComment}>
                      {isPostingComment ? "Posting..." : "Post Comment"}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-sm text-muted-foreground">
                    Sign in to share a sighting or comment.
                  </p>
                  <Button
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                  >
                    Sign In
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {post.comments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">
              <MessageCircle className="size-6 text-primary" />
              No sightings or comments yet. Be the first to share an update.
            </div>
          ) : (
            <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-border">
              {post.comments.map((comment) => {
                const author =
                  comment.userId && comment.authorName
                    ? comment.authorName
                    : "Deleted user";
                return (
                  <li key={comment.id} className="relative flex gap-4">
                    <Avatar className="ring-4 ring-background">
                      <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                        {getInitials(author)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 rounded-xl border bg-card p-4 shadow-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p className="text-sm font-semibold">{author}</p>
                        <time
                          dateTime={new Date(comment.createdAt).toISOString()}
                          className="text-xs text-muted-foreground"
                        >
                          {formatDate(comment.createdAt)}
                        </time>
                      </div>
                      <p className="mt-1.5 text-sm whitespace-pre-line text-foreground/90">
                        {comment.content}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
