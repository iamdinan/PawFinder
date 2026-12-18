import { CircleAlert, CircleCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Post } from "@/db/schema";
import { cn } from "@/lib/utils";

interface PetStatusBadgeProps {
  status: Post["status"];
  className?: string;
}

/**
 * Solid status badge (readable on top of photos as well as on cards).
 */
export function PetStatusBadge({ status, className }: PetStatusBadgeProps) {
  if (status === "found") {
    return (
      <Badge
        className={cn(
          "bg-success text-success-foreground shadow-sm",
          className,
        )}
      >
        <CircleCheck data-icon="inline-start" />
        Found
      </Badge>
    );
  }

  return (
    <Badge className={cn("bg-destructive text-white shadow-sm", className)}>
      <CircleAlert data-icon="inline-start" />
      Missing
    </Badge>
  );
}
