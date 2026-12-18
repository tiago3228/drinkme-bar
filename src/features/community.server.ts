import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import {
  COMMUNITY_COMMENT_MAX_LENGTH,
  COMMUNITY_OFFENSIVE_MESSAGE,
  COMMUNITY_POST_MAX_LENGTH,
  validateCommunityText,
} from "./community.shared";

type Client = SupabaseClient<Database>;

// One set of community rules for the site's server functions and the phone app's API.
export class CommunityError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "CommunityError";
    this.status = status;
  }
}

async function isAdmin(supabase: Client, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new CommunityError(500, "Não foi possível verificar as permissões.");
  return data === true;
}

export async function loadBlockedUserIds(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("community_blocks")
    .select("blocked_id")
    .eq("blocker_id", userId)
    .limit(1000);
  if (error) throw new CommunityError(500, "Não foi possível carregar os bloqueios.");
  return new Set(data.map((row) => row.blocked_id));
}

export async function loadCommunityFeed(supabase: Client, userId: string) {
  const blocked = await loadBlockedUserIds(supabase, userId);
  const postsResult = await supabase
    .from("community_posts")
    .select("id,user_id,body,image_path,created_at")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(60);
  if (postsResult.error) throw new CommunityError(500, "Não foi possível carregar a comunidade.");
  const posts = postsResult.data.filter((post) => !blocked.has(post.user_id));
  if (!posts.length) return [];

  const commentsResult = await supabase
    .from("community_comments")
    .select("id,post_id,user_id,body,created_at")
    .in(
      "post_id",
      posts.map((post) => post.id),
    )
    .order("created_at", { ascending: false })
    .order("id")
    .limit(1000);
  if (commentsResult.error)
    throw new CommunityError(500, "Não foi possível carregar os comentários.");
  const comments = commentsResult.data.filter((comment) => !blocked.has(comment.user_id));
  const imagePaths = posts.flatMap((post) => (post.image_path ? [post.image_path] : []));
  const authorIds = [
    ...new Set([...posts.map((post) => post.user_id), ...comments.map((c) => c.user_id)]),
  ];
  const authorsResult = await supabase.rpc("community_author_names", { _user_ids: authorIds });
  if (authorsResult.error)
    throw new CommunityError(500, "Não foi possível carregar os autores da comunidade.");
  const signedResult = imagePaths.length
    ? await supabase.storage.from("community-media").createSignedUrls(imagePaths, 3600)
    : { data: [], error: null };
  if (signedResult.error)
    throw new CommunityError(500, "Não foi possível carregar as fotos da comunidade.");
  const names = new Map(
    (authorsResult.data ?? []).map((author) => [author.id, author.display_name]),
  );
  const imageUrls = new Map(
    (signedResult.data ?? []).flatMap((signed) =>
      signed.path && signed.signedUrl ? [[signed.path, signed.signedUrl] as const] : [],
    ),
  );
  return posts.map((post) => ({
    id: post.id,
    userId: post.user_id,
    author: names.get(post.user_id)?.trim() || "Membro",
    body: post.body,
    createdAt: post.created_at,
    imageUrl: post.image_path ? (imageUrls.get(post.image_path) ?? null) : null,
    comments: comments
      .filter((comment) => comment.post_id === post.id)
      .reverse()
      .map((comment) => ({
        id: comment.id,
        userId: comment.user_id,
        author: names.get(comment.user_id)?.trim() || "Membro",
        body: comment.body,
        createdAt: comment.created_at,
      })),
  }));
}

export async function createPost(
  supabase: Client,
  userId: string,
  data: { body: string; imagePath: string | null },
) {
  const body = data.body.trim();
  if (body.length > COMMUNITY_POST_MAX_LENGTH)
    throw new CommunityError(400, "A mensagem é longa demais.");
  const moderationError = validateCommunityText(body);
  if (moderationError) throw new CommunityError(400, moderationError);
  if (!body && !data.imagePath)
    throw new CommunityError(400, "Escreva uma mensagem ou anexe uma foto.");
  if (
    data.imagePath &&
    !new RegExp(`^${userId}/[a-f0-9-]{36}\\.(jpg|jpeg|png|webp)$`, "i").test(data.imagePath)
  )
    throw new CommunityError(400, "Caminho da foto inválido.");
  const result = await supabase
    .from("community_posts")
    .insert({ user_id: userId, body, image_path: data.imagePath });
  if (result.error?.message.includes("community_offensive_language"))
    throw new CommunityError(400, COMMUNITY_OFFENSIVE_MESSAGE);
  if (result.error?.message.includes("community_post_daily_limit"))
    throw new CommunityError(429, "Você atingiu o limite de 30 publicações em 24 horas.");
  if (result.error) throw new CommunityError(500, "Não foi possível publicar sua mensagem.");
}

export async function createComment(
  supabase: Client,
  userId: string,
  data: { postId: string; body: string },
) {
  const body = data.body.trim();
  if (!body || body.length > COMMUNITY_COMMENT_MAX_LENGTH)
    throw new CommunityError(400, "Escreva um comentário de até 1.200 caracteres.");
  const moderationError = validateCommunityText(body);
  if (moderationError) throw new CommunityError(400, moderationError);
  const result = await supabase
    .from("community_comments")
    .insert({ post_id: data.postId, user_id: userId, body });
  if (result.error?.message.includes("community_offensive_language"))
    throw new CommunityError(400, COMMUNITY_OFFENSIVE_MESSAGE);
  if (result.error?.message.includes("community_comment_daily_limit"))
    throw new CommunityError(429, "Você atingiu o limite de 100 comentários em 24 horas.");
  if (result.error) throw new CommunityError(500, "Não foi possível adicionar o comentário.");
}

export async function deletePost(supabase: Client, userId: string, postId: string) {
  const postResult = await supabase
    .from("community_posts")
    .select("id,user_id,image_path")
    .eq("id", postId)
    .maybeSingle();
  const post = postResult.data;
  if (postResult.error || !post) throw new CommunityError(404, "Publicação não encontrada.");
  if (post.user_id !== userId && !(await isAdmin(supabase, userId)))
    throw new CommunityError(403, "Você só pode apagar suas próprias publicações.");
  if (post.image_path) {
    const removed = await supabase.storage.from("community-media").remove([post.image_path]);
    if (removed.error)
      throw new CommunityError(500, "Não foi possível remover a foto da publicação.");
  }
  const result = await supabase.from("community_posts").delete().eq("id", postId);
  if (result.error) throw new CommunityError(500, "Não foi possível apagar a publicação.");
}

export async function deleteComment(supabase: Client, userId: string, commentId: string) {
  const commentResult = await supabase
    .from("community_comments")
    .select("id,user_id")
    .eq("id", commentId)
    .maybeSingle();
  const comment = commentResult.data;
  if (commentResult.error || !comment) throw new CommunityError(404, "Comentário não encontrado.");
  if (comment.user_id !== userId && !(await isAdmin(supabase, userId)))
    throw new CommunityError(403, "Você só pode apagar seus próprios comentários.");
  const result = await supabase.from("community_comments").delete().eq("id", commentId);
  if (result.error) throw new CommunityError(500, "Não foi possível apagar o comentário.");
}
