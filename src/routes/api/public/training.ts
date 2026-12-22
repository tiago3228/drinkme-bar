import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { embedUrl } from "@/features/lesson-video";
import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

const Material = z.object({ id: z.uuid(), name: z.string() });
const Lesson = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  position: z.number(),
  hasVideo: z.boolean(),
  completed: z.boolean(),
  materials: z.array(Material),
});
const TrainingModule = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  position: z.number(),
  lessons: z.array(Lesson),
  materials: z.array(Material),
});
const Training = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  coverUrl: z.string().nullable(),
  // False when the account is not enrolled: modules come without lessons then.
  hasAccess: z.boolean(),
  modules: z.array(TrainingModule),
  materials: z.array(Material),
});

export const Route = createFileRoute("/api/public/training")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyTraining",
        summary: "The training with the caller's lessons, materials and progress.",
        output: Training,
        handler: async ({ supabase, userId }) => {
          const { data: course, error } = await supabase
            .from("courses")
            .select("id, title, description, cover_url")
            .order("published", { ascending: false })
            .order("created_at")
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          if (!course) throw apiError(404, "Treinamento não encontrado");
          // Row-level security decides which lessons and materials this caller receives.
          const [access, modules, lessons, progress, resources] = await Promise.all([
            supabase.rpc("can_access_course", { _course_id: course.id }),
            supabase
              .from("modules")
              .select("id, title, description, position")
              .eq("course_id", course.id)
              .order("position")
              .order("id"),
            supabase
              .from("lessons")
              .select("id, module_id, title, description, position, video_url, video_path")
              .eq("published", true)
              .order("position")
              .order("id")
              .limit(1000),
            supabase
              .from("lesson_progress")
              .select("lesson_id")
              .eq("user_id", userId)
              .eq("completed", true)
              .limit(1000),
            supabase
              .from("resources")
              .select("id, name, course_id, module_id, lesson_id, mime_type")
              .eq("is_public", false)
              .order("name")
              .order("id")
              .limit(1000),
          ]);
          for (const r of [access, modules, lessons, progress, resources]) if (r.error) throw r.error;
          const done = new Set((progress.data ?? []).map((row) => row.lesson_id));
          // A file attached as a lesson's video is played, not listed as a download.
          const materials = (resources.data ?? []).filter(
            (r) => !r.mime_type.startsWith("video/") && !r.mime_type.startsWith("audio/"),
          );
          const pick = (rows: typeof materials) => rows.map((r) => ({ id: r.id, name: r.name }));
          return {
            id: course.id,
            title: course.title,
            description: course.description,
            coverUrl: course.cover_url,
            hasAccess: access.data === true,
            materials: pick(materials.filter((r) => r.course_id === course.id)),
            modules: (modules.data ?? []).map((m) => ({
              id: m.id,
              title: m.title,
              description: m.description,
              position: m.position,
              materials: pick(materials.filter((r) => r.module_id === m.id && !r.lesson_id)),
              lessons: (lessons.data ?? [])
                .filter((l) => l.module_id === m.id)
                .map((l) => ({
                  id: l.id,
                  title: l.title,
                  description: l.description,
                  position: l.position,
                  hasVideo: Boolean(l.video_path || (l.video_url && embedUrl(l.video_url))),
                  completed: done.has(l.id),
                  materials: pick(materials.filter((r) => r.lesson_id === l.id)),
                })),
            })),
          };
        },
      }),
    ),
  },
});
