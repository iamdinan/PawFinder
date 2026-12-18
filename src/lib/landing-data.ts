import { cache } from "react";
import { asc, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { comments, posts } from "@/db/schema";

/**
 * Landing page queries. Each is wrapped in React `cache()` so it runs at most
 * once per request, however many components call it.
 */
export const getRecentMissingPets = cache(async () => {
  return db.query.posts.findMany({
    where: eq(posts.status, "missing"),
    orderBy: [desc(posts.createdAt)],
    limit: 3,
    with: {
      comments: {
        columns: { id: true },
      },
    },
  });
});

/**
 * Up to 3 photos for the hero collage: missing pets first (enum order is
 * "missing" < "found"), newest first within each status.
 */
export const getHeroPets = cache(async () => {
  return db.query.posts.findMany({
    columns: { id: true, petName: true, species: true, imageUrl: true },
    orderBy: [asc(posts.status), desc(posts.createdAt)],
    limit: 3,
  });
});

export const getCommunityStats = cache(async () => {
  const [statusCounts, [commentCount]] = await Promise.all([
    db
      .select({ status: posts.status, total: count() })
      .from(posts)
      .groupBy(posts.status),
    db.select({ total: count() }).from(comments),
  ]);

  const byStatus = Object.fromEntries(
    statusCounts.map((row) => [row.status, row.total]),
  );

  return {
    missing: byStatus.missing ?? 0,
    found: byStatus.found ?? 0,
    comments: commentCount?.total ?? 0,
  };
});
