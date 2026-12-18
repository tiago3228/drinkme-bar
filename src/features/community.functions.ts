import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  createComment,
  createPost,
  deleteComment,
  deletePost,
  loadCommunityFeed,
} from "./community.server";
import { COMMUNITY_COMMENT_MAX_LENGTH, COMMUNITY_POST_MAX_LENGTH } from "./community.shared";

export const communityContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => loadCommunityFeed(context.supabase, context.userId));

export const createCommunityPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      body: z.string().max(COMMUNITY_POST_MAX_LENGTH),
      imagePath: z.string().max(300).nullable(),
    }),
  )
  .handler(async ({ context, data }) => {
    await createPost(context.supabase, context.userId, data);
    return { success: true };
  });

export const createCommunityComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      postId: z.string().uuid(),
      body: z.string().trim().min(1).max(COMMUNITY_COMMENT_MAX_LENGTH),
    }),
  )
  .handler(async ({ context, data }) => {
    await createComment(context.supabase, context.userId, data);
    return { success: true };
  });

export const deleteCommunityPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ postId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await deletePost(context.supabase, context.userId, data.postId);
    return { success: true };
  });

export const deleteCommunityComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ commentId: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await deleteComment(context.supabase, context.userId, data.commentId);
    return { success: true };
  });
