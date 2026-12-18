import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

const CourseModule = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  position: z.number(),
});

const CourseOverview = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  price: z.number(),
  coverUrl: z.string().nullable(),
  modules: z.array(CourseModule),
});

export const Route = createFileRoute("/api/public/course")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCourseOverview",
        summary: "The published training shown to everyone, with its modules in order.",
        public: true,
        output: CourseOverview,
        handler: async ({ supabase }) => {
          const { data: course, error } = await supabase
            .from("courses")
            .select("id, title, description, price, cover_url")
            .eq("published", true)
            .order("created_at")
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          if (!course) throw apiError(404, "Treinamento não encontrado");
          const { data: modules, error: modulesError } = await supabase
            .from("modules")
            .select("id, title, description, position")
            .eq("course_id", course.id)
            .order("position")
            .order("id");
          if (modulesError) throw modulesError;
          return {
            id: course.id,
            title: course.title,
            description: course.description,
            price: Number(course.price),
            coverUrl: course.cover_url,
            modules: modules.map((m) => ({
              id: m.id,
              title: m.title,
              description: m.description,
              position: m.position,
            })),
          };
        },
      }),
    ),
  },
});
