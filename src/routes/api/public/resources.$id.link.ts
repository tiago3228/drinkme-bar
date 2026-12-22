import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/resources/$id/link")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getResourceLink",
        summary: "A ten-minute download address for a material the caller may open.",
        input: z.object({ id: z.uuid() }),
        output: z.object({ name: z.string(), url: z.string() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("resources")
            .select("name, path")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Material indisponível ou acesso não autorizado.");
          const signed = await supabase.storage.from("course-media").createSignedUrl(data.path, 600);
          if (signed.error) throw apiError(404, "Material indisponível ou acesso não autorizado.");
          return { name: data.name, url: signed.data.signedUrl };
        },
      }),
    ),
  },
});
