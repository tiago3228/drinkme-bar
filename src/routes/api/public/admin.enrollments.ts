import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { requireAdmin } from "@/lib/api-admin.server";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/enrollments")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "adminSetEnrollment",
        summary: "Gives or removes one person's access to a training.",
        input: z.object({ userId: z.uuid(), courseId: z.uuid(), enrolled: z.boolean() }),
        output: z.object({ userId: z.uuid(), enrolled: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          await requireAdmin(supabase, userId);
          const existing = await supabase
            .from("enrollments")
            .select("id")
            .eq("user_id", input.userId)
            .eq("course_id", input.courseId)
            .limit(1);
          if (existing.error) throw existing.error;
          if (input.enrolled && !existing.data.length) {
            const { error } = await supabase
              .from("enrollments")
              .insert({ user_id: input.userId, course_id: input.courseId });
            if (error) throw error;
          }
          if (!input.enrolled && existing.data.length) {
            const { error } = await supabase
              .from("enrollments")
              .delete()
              .eq("user_id", input.userId)
              .eq("course_id", input.courseId);
            if (error) throw error;
          }
          return { userId: input.userId, enrolled: input.enrolled };
        },
      }),
    ),
  },
});
