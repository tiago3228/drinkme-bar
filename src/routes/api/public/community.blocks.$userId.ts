import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/community/blocks/$userId")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "unblockCommunityUser",
        input: z.object({ userId: z.uuid() }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase
            .from("community_blocks")
            .delete()
            .eq("blocker_id", userId)
            .eq("blocked_id", input.userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
