import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { deletePost } from "@/features/community.server";
import { communityCall } from "@/lib/api-community.server";
import { apiDelete, apiHandlers } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/community/posts/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteCommunityPost",
        input: z.object({ id: z.uuid() }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          await communityCall(() => deletePost(supabase, userId, input.id));
          return { ok: true };
        },
      }),
    ),
  },
});
