import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/community/reports")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "reportCommunityContent",
        summary: "Records a report of one post or one comment for the administrators.",
        input: z.object({
          postId: z.uuid().optional(),
          commentId: z.uuid().optional(),
          reason: z.string().trim().max(500).default(""),
        }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          if (Boolean(input.postId) === Boolean(input.commentId))
            throw apiError(400, "Indique uma publicação ou um comentário.");
          const { error } = await supabase.from("community_reports").insert({
            reporter_id: userId,
            post_id: input.postId ?? null,
            comment_id: input.commentId ?? null,
            reason: input.reason,
          });
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
