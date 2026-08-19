import { sanitizeAcfValue, sanitizeHtmlContent } from "./sanitize";

import type { Post, Tag, Category, Page, WordpressPost, PostTile, WordpressPage } from "types";

export const toPost = <T extends WordpressPost>({
  id,
  title,
  slug,
  excerpt,
  content,
  acf,
  date,
}: T): Omit<Post, "categories" | "tags"> => ({
  id,
  title: sanitizeHtmlContent(title.rendered),
  date,
  slug,
  excerpt: sanitizeHtmlContent(excerpt.rendered),
  content: sanitizeHtmlContent(content.rendered),
  acf: sanitizeAcfValue(acf) as Post["acf"],
});

export const toPostTile = <T extends WordpressPost>({
  id,
  title,
  slug,
  excerpt,
  acf,
  date,
}: T): Omit<PostTile, "categories" | "tags"> => ({
  id,
  title: sanitizeHtmlContent(title.rendered),
  date,
  slug,
  excerpt: sanitizeHtmlContent(excerpt.rendered),
  acf: sanitizeAcfValue(acf) as PostTile["acf"],
});

export const toTag = <T extends Tag>({ id, slug, name }: T): Tag => ({
  id,
  slug,
  name,
});

export const toCategory = <T extends Category>({ id, slug, name }: T): Category => ({
  id,
  slug,
  name,
});

export const toPage = <T extends WordpressPage>({
  id,
  slug,
  title,
  excerpt,
  content,
  acf,
}: T): Page => ({
  id,
  slug,
  title: sanitizeHtmlContent(title.rendered),
  content: sanitizeHtmlContent(content.rendered),
  acf: sanitizeAcfValue(acf) as Page["acf"],
  excerpt: sanitizeHtmlContent(excerpt.rendered),
});
