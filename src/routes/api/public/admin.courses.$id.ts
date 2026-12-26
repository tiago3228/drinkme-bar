import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { requireAdmin } from "@/lib/api-admin.server";
import { apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/courses/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "adminUpdateCourse",
        input: z.object({
          id: z.uuid(),
          title: z.string().trim().min(1).max(200).optional(),
          description: z.string().trim().max(2000).optional(),
          price: z.number().min(0).max(100000).optional(),
          published: z.boolean().optional(),
        }),
        output: z.object({
          id: z.uuid(),
          title: z.string(),
          description: z.string(),
          price: z.number(),
          published: z.boolean(),
        }),
        handler: async ({ input, supabase, userId }) => {
          await requireAdmin(supabase, userId);
          const { id, ...rest } = input;
          const { data, error } = await supabase
            .from("courses")
            .update(withoutUndefined(rest))
            .eq("id", id)
            .select("id, title, description, price, published")
            .single();
          if (error) throw error;
          return { ...data, price: Number(data.price) };
        },
      }),
    ),
  },
});
