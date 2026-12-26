import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/community/blocks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listBlockedUsers",
        output: z.object({ people: z.array(z.object({ userId: z.uuid(), name: z.string() })) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("community_blocks")
            .select("blocked_id")
            .eq("blocker_id", userId)
            .order("created_at", { ascending: false })
            .order("blocked_id")
            .limit(1000);
          if (error) throw error;
          const ids = data.map((row) => row.blocked_id);
          if (!ids.length) return { people: [] };
          const names = await supabase.rpc("community_author_names", { _user_ids: ids });
          if (names.error) throw names.error;
          const byId = new Map((names.data ?? []).map((n) => [n.id, n.display_name]));
          return {
            people: ids.map((id) => ({ userId: id, name: byId.get(id)?.trim() || "Membro" })),
          };
        },
      }),
      apiPost({
        name: "blockCommunityUser",
        summary: "Hides everything this person posts from the caller.",
        input: z.object({ userId: z.uuid() }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          if (input.userId === userId) throw apiError(400, "Você não pode bloquear a si mesmo.");
          const { error } = await supabase
            .from("community_blocks")
            .upsert(
              { blocker_id: userId, blocked_id: input.userId },
              { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true },
            );
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
