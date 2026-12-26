import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { requireAdmin } from "@/lib/api-admin.server";
import { apiGet, apiHandlers } from "@/lib/api-route";

const Overview = z.object({
  course: z
    .object({
      id: z.uuid(),
      title: z.string(),
      description: z.string(),
      price: z.number(),
      published: z.boolean(),
    })
    .nullable(),
  lessons: z.array(
    z.object({ id: z.uuid(), title: z.string(), moduleTitle: z.string(), published: z.boolean() }),
  ),
  people: z.array(z.object({ userId: z.uuid(), name: z.string(), enrolled: z.boolean() })),
  reports: z.array(
    z.object({
      id: z.uuid(),
      kind: z.enum(["post", "comment"]),
      postId: z.uuid().nullable(),
      commentId: z.uuid().nullable(),
      text: z.string(),
      reason: z.string(),
      createdAt: z.iso.datetime({ offset: true }),
    }),
  ),
});

export const Route = createFileRoute("/api/public/admin/overview")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAdminOverview",
        summary: "What an administrator manages from the phone: training, people and reports.",
        output: Overview,
        handler: async ({ supabase, userId }) => {
          await requireAdmin(supabase, userId);
          const { data: course, error } = await supabase
            .from("courses")
            .select("id, title, description, price, published")
            .order("created_at")
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          const [modules, lessons, profiles, enrollments, reports] = await Promise.all([
            supabase.from("modules").select("id, title, position").order("position").order("id"),
            supabase
              .from("lessons")
              .select("id, module_id, title, published, position")
              .order("position")
              .order("id")
              .limit(1000),
            supabase
              .from("profiles")
              .select("id, display_name")
              .order("display_name")
              .order("id")
              .limit(1000),
            supabase.from("enrollments").select("user_id, course_id").limit(1000),
            supabase
              .from("community_reports")
              .select("id, post_id, comment_id, reason, created_at")
              .order("created_at", { ascending: false })
              .order("id")
              .limit(100),
          ]);
          for (const r of [modules, lessons, profiles, enrollments, reports])
            if (r.error) throw r.error;
          const reportRows = reports.data ?? [];
          const postIds = reportRows.flatMap((r) => (r.post_id ? [r.post_id] : []));
          const commentIds = reportRows.flatMap((r) => (r.comment_id ? [r.comment_id] : []));
          const [posts, comments] = await Promise.all([
            postIds.length
              ? supabase.from("community_posts").select("id, body").in("id", postIds)
              : { data: [], error: null },
            commentIds.length
              ? supabase.from("community_comments").select("id, body").in("id", commentIds)
              : { data: [], error: null },
          ]);
          if (posts.error) throw posts.error;
          if (comments.error) throw comments.error;
          const text = new Map(
            [...(posts.data ?? []), ...(comments.data ?? [])].map((r) => [r.id, r.body]),
          );
          const moduleRows = modules.data ?? [];
          const order = new Map(moduleRows.map((m, i) => [m.id, i]));
          const titles = new Map(moduleRows.map((m) => [m.id, m.title]));
          const enrolled = new Set(
            (enrollments.data ?? [])
              .filter((e) => e.course_id === course?.id)
              .map((e) => e.user_id),
          );
          return {
            course: course ? { ...course, price: Number(course.price) } : null,
            lessons: (lessons.data ?? [])
              .slice()
              .sort((a, b) => (order.get(a.module_id) ?? 0) - (order.get(b.module_id) ?? 0))
              .map((l) => ({
                id: l.id,
                title: l.title,
                moduleTitle: titles.get(l.module_id) ?? "",
                published: l.published,
              })),
            people: (profiles.data ?? []).map((p) => ({
              userId: p.id,
              name: p.display_name.trim() || "Sem nome",
              enrolled: enrolled.has(p.id),
            })),
            reports: reportRows.map((r) => ({
              id: r.id,
              kind: r.post_id ? ("post" as const) : ("comment" as const),
              postId: r.post_id,
              commentId: r.comment_id,
              text: text.get(r.post_id ?? r.comment_id ?? "") ?? "",
              reason: r.reason,
              createdAt: new Date(r.created_at).toISOString(),
            })),
          };
        },
      }),
    ),
  },
});
