import { z } from "zod/v4";

export const CommunityComment = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  author: z.string(),
  body: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const CommunityPost = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  author: z.string(),
  body: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
  imageUrl: z.string().nullable(),
  comments: z.array(CommunityComment),
});

export const Done = z.object({ ok: z.boolean() });
