import "server-only";

import { EmbedPostTile } from "components/blog/posts/embed/EmbedPostTile";
import { env } from "env/server";
import { Category, Post, PostTile, Tag } from "types";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_TAGS,
  POSTS_PER_PAGE,
  POST_LINK_REGEX,
  URL_REGEX,
} from "utils/consts";
import { buildQuery, isSafeWpSlug } from "utils/functions";
import { toCategory, toPage, toPost, toPostTile, toTag } from "utils/mappers";
import { isCategory, isTag, isWordpressPage, isWordpressPost } from "utils/validation/validator";

const headers = {
  "Content-Type": "application/json",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

type GetPostsParams = {
  slug?: string;
  categories?: string[];
  tags?: string[];
  query?: string;
  perPage?: number;
  page?: number;
  offset?: number;
};

type ApiGetPostsResponse = {
  readonly categories: Category[];
  readonly posts: Post[];
  readonly tags: Tag[];
};

type ApiGetPostsTilesResponse = {
  readonly categories: Category[];
  readonly posts: PostTile[];
  readonly tags: Tag[];
};

type ApiPostsResponse = ApiGetPostsResponse | ApiGetPostsTilesResponse;

export const fetchTags = async () => {
  const response = await fetch(`${env.WP_API_URL}/wp-json/wp/v2/tags`, {
    method: "GET",
    headers,
    next: {
      revalidate: 60,
    },
  });

  const tags: unknown = await response.json();

  if (Array.isArray(tags) && tags.every(isTag)) {
    return tags.map(toTag);
  }

  return [];
};

export const fetchCategories = async () => {
  const response = await fetch(`${env.WP_API_URL}/wp-json/wp/v2/categories`, {
    method: "GET",
    headers,
    next: {
      revalidate: 60,
    },
  });

  const categories: unknown = await response.json();

  if (Array.isArray(categories) && categories.every(isCategory)) {
    return categories.map(toCategory);
  }

  return [];
};

export async function fetchPosts({
  slug,
}: Pick<GetPostsParams, "slug">): Promise<ApiGetPostsResponse>;
export async function fetchPosts({
  categories,
  tags,
  query,
  perPage,
  page,
}: Omit<GetPostsParams, "slug">): Promise<ApiGetPostsTilesResponse>;
export async function fetchPosts({
  categories = [],
  tags = [],
  query = "",
  perPage = POSTS_PER_PAGE,
  page = 1,
  slug = "",
  offset = 0,
}: GetPostsParams): Promise<ApiPostsResponse> {
  const fetchedCategories = (await fetchCategories()) || DEFAULT_CATEGORIES;
  const fetchedTags = (await fetchTags()) || DEFAULT_TAGS;

  const safeCategories = categories.filter(isSafeWpSlug);
  const safeTags = tags.filter(isSafeWpSlug);
  const safeSlug = slug && isSafeWpSlug(slug) ? slug : "";
  const safeQuery = query.slice(0, 200);
  const safePerPage = Math.min(Math.max(1, perPage), 50);
  const safePage = Math.max(1, page);
  const safeOffset = Math.max(0, offset);

  const formattedCategories = safeCategories
    .map((category) => fetchedCategories.find(({ slug }) => category === slug)?.id)
    .join(",");

  const formattedTags = safeTags
    .map((tag) => fetchedTags.find(({ slug }) => tag === slug)?.id)
    .join(",");

  const apiQuery = buildQuery([
    { key: "page", value: safePage },
    { key: "per_page", value: safePerPage },
    { key: "slug", value: safeSlug },
    { key: "search", value: safeQuery },
    { key: "categories", value: safeCategories.length && formattedCategories },
    { key: "tags", value: safeTags.length && formattedTags },
    { key: "offset", value: safeOffset },
  ]);

  const response = await fetch(`${env.WP_API_URL}/wp-json/wp/v2/posts?${apiQuery}`, {
    method: "GET",
    headers,
    next: {
      revalidate: 60,
    },
  });

  const posts: unknown = await response.json();

  if (Array.isArray(posts) && posts.every(isWordpressPost)) {
    return {
      posts: posts.map((post) => {
        const categories = post.categories.map((category) =>
          fetchedCategories.find(({ id }) => category === id),
        );

        const tags = post.tags.map((tag) => fetchedTags.find(({ id }) => tag === id));

        const mappedPost = slug ? toPost(post) : toPostTile(post);

        return { ...mappedPost, categories, tags };
      }),
      categories: fetchedCategories,
      tags: fetchedTags,
    } as ApiPostsResponse;
  }

  return {
    posts: [],
    categories: fetchedCategories,
    tags: fetchedTags,
  };
}

export const fetchPostTile = async (slug: string) => {
  const {
    posts: [post],
    categories,
    tags,
  } = await fetchPosts({ slug });

  if (!post) {
    return { post, categories, tags };
  }

  const postTile = Object.fromEntries(
    Object.entries(post).filter(([key]) => key !== "content"),
  ) as PostTile;

  return { post: postTile, categories, tags };
};

export const fetchPost = async (slug: string) => {
  const {
    posts: [post],
    categories,
    tags,
  } = await fetchPosts({ slug });

  if (!post) {
    return { post, categories, tags };
  }

  const ReactDOMServer = (await import("react-dom/server")).default;
  const embedLinkMatches = post.content.match(POST_LINK_REGEX);

  if (!embedLinkMatches) return { post, categories, tags };

  const embedPosts = await Promise.all(
    embedLinkMatches.map(async (match) => {
      const url = match.match(URL_REGEX);
      if (!url || !url[0]) return;

      const [, , category, slug] = url[0]
        .split("/")
        .filter(Boolean)
        .map((x) => x.replace(/['"]+/g, ""));
      if (!slug || !category) return;

      const { post: embedPost } = await fetchPostTile(slug);
      if (!embedPost) return;

      const embedPostTile = ReactDOMServer.renderToString(<EmbedPostTile post={embedPost} />);

      return { match, embedPostTile };
    }),
  );

  const replacedContent = embedPosts
    .filter((x): x is { match: string; embedPostTile: string } => !!x)
    .reduce(
      (content, { match, embedPostTile }) => content.replace(match, embedPostTile),
      post.content,
    );

  return { post: { ...post, content: replacedContent }, categories, tags };
};

export const fetchPage = async (slug: string) => {
  if (!isSafeWpSlug(slug)) {
    return null;
  }

  const response = await fetch(
    `${env.WP_API_URL}/wp-json/wp/v2/pages?${new URLSearchParams({ slug }).toString()}`,
    {
      method: "GET",
      headers,
      next: {
        revalidate: 60,
      },
    },
  );

  const pages: unknown = await response.json();

  if (Array.isArray(pages)) {
    const page: unknown = pages[0];

    if (isWordpressPage(page)) {
      return toPage(page);
    }

    return null;
  }

  return null;
};
