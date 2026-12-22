import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { embedUrl } from "@/features/lesson-video";
import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/lessons/$id/video")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getLessonVideo",
        summary: "A one-hour address for the lesson's video file, or its external player page.",
        input: z.object({ id: z.uuid() }),
        output: z.object({ kind: z.enum(["file", "page", "none"]), url: z.string().nullable() }),
        handler: async ({ input, supabase }) => {
          // Row-level security returns the lesson only to enrolled students and administrators.
          const { data: lesson, error } = await supabase
            .from("lessons")
            .select("video_path, video_url")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!lesson) throw apiError(404, "Aula indisponível ou acesso não autorizado.");
          if (lesson.video_path) {
            const signed = await supabase.storage
              .from("course-media")
              .createSignedUrl(lesson.video_path, 3600);
            if (signed.error) throw apiError(404, "Vídeo indisponível.");
            return { kind: "file" as const, url: signed.data.signedUrl };
          }
          const page = lesson.video_url ? embedUrl(lesson.video_url) : "";
          return page ? { kind: "page" as const, url: page } : { kind: "none" as const, url: null };
        },
      }),
    ),
  },
});
