import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { requireAdmin } from "@/lib/api-admin.server";
import { apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/lessons/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "adminSetLessonPublished",
        input: z.object({ id: z.uuid(), published: z.boolean() }),
        output: z.object({ id: z.uuid(), published: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          await requireAdmin(supabase, userId);
          const { data, error } = await supabase
            .from("lessons")
            .update({ published: input.published })
            .eq("id", input.id)
            .select("id, published")
            .single();
          if (error) throw error;
          return data;
        },
      }),
    ),
  },
});
