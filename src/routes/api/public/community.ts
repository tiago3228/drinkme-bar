import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { createPost, loadCommunityFeed } from "@/features/community.server";
import { COMMUNITY_POST_MAX_LENGTH } from "@/features/community.shared";
import { communityCall } from "@/lib/api-community.server";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { CommunityPost, Done } from "@/lib/api-schemas/community";

const iso = (value: string) => new Date(value).toISOString();

export const Route = createFileRoute("/api/public/community")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listCommunityPosts",
        summary: "The latest posts with their comments, without people the caller blocked.",
        output: z.object({ posts: z.array(CommunityPost) }),
        handler: async ({ supabase, userId }) => {
          const posts = await communityCall(() => loadCommunityFeed(supabase, userId));
          return {
            posts: posts.map((post) => ({
              ...post,
              createdAt: iso(post.createdAt),
              comments: post.comments.map((c) => ({ ...c, createdAt: iso(c.createdAt) })),
            })),
          };
        },
      }),
      apiPost({
        name: "createCommunityPost",
        input: z.object({ body: z.string().trim().min(1).max(COMMUNITY_POST_MAX_LENGTH) }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          await communityCall(() =>
            createPost(supabase, userId, { body: input.body, imagePath: null }),
          );
          return { ok: true };
        },
      }),
    ),
  },
});
