import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPut } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/lessons/$id/progress")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "setLessonProgress",
        input: z.object({ id: z.uuid(), completed: z.boolean() }),
        output: z.object({ lessonId: z.uuid(), completed: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          // Only lessons this caller may open accept progress.
          const lesson = await supabase.from("lessons").select("id").eq("id", input.id).maybeSingle();
          if (lesson.error) throw lesson.error;
          if (!lesson.data) throw apiError(404, "Aula indisponível ou acesso não autorizado.");
          const { error } = await supabase.from("lesson_progress").upsert({
            user_id: userId,
            lesson_id: input.id,
            completed: input.completed,
            updated_at: new Date().toISOString(),
          });
          if (error) throw error;
          return { lessonId: input.id, completed: input.completed };
        },
      }),
    ),
  },
});
