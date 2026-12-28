import { z } from "zod";

export const profileSchema = z
  .object({
    nickname: z.string().trim().min(1).max(160),
    status: z.string().max(120),
    intro: z.string().max(500),
    occupation: z.string().max(160),
    interests: z.string().max(240),
    hobbies: z.string().max(500),
    favorites: z.string().max(240),
    values: z.string().max(500),
    goals: z.string().max(500),
    about: z.string().max(5000),
    avatar: z
      .string()
      .max(240)
      .regex(/^(?:(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif))?$/i),
  })
  .strict();

export const settingsSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    description: z.string().max(320),
    updated: z.iso.date(),
    theme: z.enum(["midnight", "amber"]),
    audio: z.literal("rain"),
  })
  .strict();

const postFields = z
  .object({
    title: z.string().trim().min(1).max(150),
    body: z.string().max(30000),
    categoryId: z.number().int().positive(),
    visibility: z.enum(["public", "private", "draft"]),
    tags: z.array(z.string().trim().min(1).max(160)).max(12).default([]),
  })
  .strict();

export const postPatchSchema = postFields
  .extend({ tags: postFields.shape.tags.unwrap() })
  .partial();
export const postSchema = postFields.refine(
  (post) => post.visibility === "draft" || post.body.trim().length > 0,
  { message: "게시글 본문을 입력하세요.", path: ["body"] },
);

export const categorySchema = z
  .object({ name: z.string().trim().min(1).max(36) })
  .strict();
export type Profile = z.infer<typeof profileSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type PostInput = z.infer<typeof postSchema>;
export type Post = PostInput & {
  id: number;
  category: string;
  slug: string | null;
  createdAt: string;
  updatedAt: string;
};
export type Category = { id: number; name: string };
export type PostPage = {
  items: Post[];
  page: number;
  total: number;
  pageSize: number;
};
export type Visitors = { today: number; total: number };

export type PublicContent = {
  profile: Profile;
  settings: Settings;
  categories: string[];
  posts: {
    id: string;
    category: string;
    title: string;
    body: string;
    date: string;
    updated?: string;
    tags: string[];
  }[];
};
