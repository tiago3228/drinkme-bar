import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { deleteComment } from "@/features/community.server";
import { communityCall } from "@/lib/api-community.server";
import { apiDelete, apiHandlers } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/community/comments/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteCommunityComment",
        input: z.object({ id: z.uuid() }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          await communityCall(() => deleteComment(supabase, userId, input.id));
          return { ok: true };
        },
      }),
    ),
  },
});
