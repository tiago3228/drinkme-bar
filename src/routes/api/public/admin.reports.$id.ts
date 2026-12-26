import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { requireAdmin } from "@/lib/api-admin.server";
import { apiDelete, apiHandlers } from "@/lib/api-route";
import { Done } from "@/lib/api-schemas/community";

export const Route = createFileRoute("/api/public/admin/reports/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "adminCloseReport",
        input: z.object({ id: z.uuid() }),
        output: Done,
        handler: async ({ input, supabase, userId }) => {
          await requireAdmin(supabase, userId);
          const { error } = await supabase.from("community_reports").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
