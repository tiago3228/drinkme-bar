import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { loadPublicGallery } from "@/features/gallery.server";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/gallery")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getGallery",
        summary: "The public photo gallery, in the order set on the website.",
        public: true,
        output: z.object({
          photos: z.array(
            z.object({ id: z.uuid(), title: z.string(), description: z.string(), imageUrl: z.string() }),
          ),
        }),
        handler: async ({ request }) => {
          // Always read as a visitor, even for a signed-in caller: only photos marked public qualify.
          const { createClient } = await import("@supabase/supabase-js");
          const url = process.env["SUPABASE_URL"];
          const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
          if (!url || !key) throw new Error("Missing backend connection");
          void request;
          const visitor = createClient(url, key, { auth: { persistSession: false } });
          const { data, error } = await visitor
            .from("site_settings")
            .select("value")
            .eq("key", "home")
            .maybeSingle();
          if (error) throw error;
          const home = data?.value as Record<string, unknown> | null | undefined;
          const photos = await loadPublicGallery(visitor, home?.["gallery_items"]);
          return {
            photos: photos.map((p) => ({
              id: p.resource_id,
              title: p.title,
              description: p.description,
              imageUrl: p.imageUrl,
            })),
          };
        },
      }),
    ),
  },
});
