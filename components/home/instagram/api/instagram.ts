import { z } from "zod";

const GRAPH_API_URL = "https://graph.facebook.com/v27.0";

const responseSchema = z.object({
  business_discovery: z.object({
    media: z.object({
      data: z.array(
        z.object({
          media_type: z.string(),
          media_url: z.string().optional(),
          permalink: z.string(),
          caption: z.string().optional(),
        }),
      ),
    }),
  }),
});

const errorSchema = z.object({
  error: z.object({ message: z.string() }),
});

/**
 * Fetches the latest image posts of a public Instagram Business/Creator account
 * using the Business Discovery API and a non-expiring System User token.
 */
export const fetchLatestInstagramPosts = async () => {
  const { IG_USER_ID, IG_TOKEN, IG_TARGET_USERNAME } = process.env;

  if (!IG_USER_ID || !IG_TOKEN || !IG_TARGET_USERNAME) {
    throw new Error("Missing IG_USER_ID, IG_TOKEN or IG_TARGET_USERNAME env variable.");
  }

  const url = new URL(`${GRAPH_API_URL}/${IG_USER_ID}`);
  url.searchParams.set(
    "fields",
    `business_discovery.username(${IG_TARGET_USERNAME}){media.limit(12){media_type,media_url,permalink,caption}}`,
  );
  url.searchParams.set("access_token", IG_TOKEN);

  const response = await fetch(url, { next: { revalidate: 60 * 60 } });
  const data: unknown = await response.json();

  const parsed = responseSchema.safeParse(data);

  if (!parsed.success) {
    const message = errorSchema.safeParse(data).data?.error.message ?? "Unexpected response shape.";
    throw new Error(`Instagram API error: ${message}`);
  }

  return parsed.data.business_discovery.media.data
    .flatMap(({ media_type, media_url, permalink, caption }) =>
      (media_type === "IMAGE" || media_type === "CAROUSEL_ALBUM") && media_url
        ? [{ media_url, permalink, caption }]
        : [],
    )
    .slice(0, 5);
};
