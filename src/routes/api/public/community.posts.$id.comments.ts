import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { createComment } from "@/features/community.server";
import { COMMUNITY_COMMENT_MAX_LENGTH } from "@/features/community.shared";
import { communityCall } from "@/lib/api-community.server";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/community/posts/$id/comments")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createCommunityComment",
        input: z.object({
          id: z.uuid(),
          body: z.string().trim().min(1).max(COMMUNITY_COMMENT_MAX_LENGTH),
        }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          await communityCall(() =>
            createComment(supabase, userId, { postId: input.id, body: input.body }),
          );
          return { ok: true };
        },
      }),
    ),
  },
});
