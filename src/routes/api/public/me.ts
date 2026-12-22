import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { isAdmin } from "@/lib/api-admin.server";
import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

const Me = z.object({
  userId: z.uuid(),
  displayName: z.string(),
  isAdmin: z.boolean(),
  // Enrolled in at least one training; admins count as members too.
  isMember: z.boolean(),
});

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        summary: "The signed-in person's profile and what they may open.",
        output: Me,
        handler: async ({ supabase, userId }) => {
          const [profile, admin, enrollments] = await Promise.all([
            supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle(),
            isAdmin(supabase, userId),
            supabase
              .from("enrollments")
              .select("id", { count: "exact", head: true })
              .eq("user_id", userId),
          ]);
          if (profile.error) throw profile.error;
          if (enrollments.error) throw enrollments.error;
          return {
            userId,
            displayName: profile.data?.display_name ?? "",
            isAdmin: admin,
            isMember: admin || (enrollments.count ?? 0) > 0,
          };
        },
      }),
      apiPatch({
        name: "updateMyProfile",
        input: z.object({ displayName: z.string().trim().min(1).max(100) }),
        output: z.object({ displayName: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("profiles")
            .update({ display_name: input.displayName })
            .eq("id", userId)
            .select("display_name")
            .single();
          if (error) throw error;
          return { displayName: data.display_name };
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        summary: "Permanently removes the caller's account, progress, posts and photos.",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          if (await isAdmin(supabase, userId)) {
            const admins = await supabase
              .from("user_roles")
              .select("id", { count: "exact", head: true })
              .eq("role", "admin");
            if (admins.error) throw admins.error;
            if ((admins.count ?? 0) <= 1)
              throw apiError(
                409,
                "Você é o único administrador. Convide outro administrador pelo site antes de excluir esta conta.",
              );
          }
          // Privileged step, scoped to the verified caller only.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const photos = await supabaseAdmin.storage
            .from("community-media")
            .list(userId, { limit: 1000 });
          if (photos.error) throw photos.error;
          if (photos.data.length) {
            const removed = await supabaseAdmin.storage
              .from("community-media")
              .remove(photos.data.map((file) => `${userId}/${file.name}`));
            if (removed.error) throw removed.error;
          }
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true };
        },
      }),
    ),
  },
});
