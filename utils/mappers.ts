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
  title: title.rendered,
  date,
  slug,
  excerpt: excerpt.rendered,
  content: content.rendered,
  acf,
});

// Tiles only read `acf.image`. Keeping the rest of the ACF fields out of tiles
// keeps them out of the RSC payload of every page that renders a tile list.
export const toPostTileAcf = (acf: Record<string, unknown>) =>
  "image" in acf ? { image: acf.image } : {};

export const toPostTile = <T extends WordpressPost>({
  id,
  title,
  slug,
  excerpt,
  acf,
  date,
}: T): Omit<PostTile, "categories" | "tags"> => ({
  id,
  title: title.rendered,
  date,
  slug,
  excerpt: excerpt.rendered,
  acf: toPostTileAcf(acf),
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
  title: title.rendered,
  content: content.rendered,
  acf,
  excerpt: excerpt.rendered,
});
