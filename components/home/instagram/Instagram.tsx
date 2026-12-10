import { Suspense } from "react";

import { Image } from "components/common/image/Image";
import { Loader } from "components/common/loader/Loader";
import { env } from "env/server";

import styles from "./Instagram.module.scss";

type Post = {
  media_type: string;
  media_url?: string;
  permalink: string;
  caption?: string;
};

type Response = {
  business_discovery?: { media: { data: Post[] } };
  error?: { message: string };
};

const getPosts = async () => {
  const url = new URL(`https://graph.facebook.com/v27.0/${env.IG_USER_ID}`);
  url.searchParams.set(
    "fields",
    `business_discovery.username(${env.IG_TARGET_USERNAME}){media.limit(12){media_type,media_url,permalink,caption}}`,
  );
  url.searchParams.set("access_token", env.IG_TOKEN);

  const response = await fetch(url, { next: { revalidate: 60 * 60 } });
  const data = (await response.json()) as Response;

  if (!data.business_discovery) {
    throw new Error(data.error?.message ?? "Unexpected response.");
  }

  return data.business_discovery.media.data
    .filter(
      (post): post is Post & { media_url: string } =>
        (post.media_type === "IMAGE" || post.media_type === "CAROUSEL_ALBUM") && !!post.media_url,
    )
    .slice(0, 5);
};

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <section className={styles.section}>
    <span className={styles.title}>instagram</span>
    {children}
  </section>
);

const InstagramPosts = async () => {
  const posts = await getPosts().catch((e: unknown) => {
    console.error("[instagram] Loading posts failed:", e);
    return null;
  });

  if (!posts) return null;

  return (
    <Wrapper>
      <div className={styles.images}>
        {posts.map(({ permalink, media_url, caption }) => (
          <a
            href={permalink}
            target="_blank"
            rel="noopener noreferrer"
            key={permalink}
            className={styles.link}
          >
            <span className="sr-only">{caption}</span>
            <div className={styles.image}>
              <Image src={media_url} alt="" fill />
            </div>
          </a>
        ))}
      </div>
    </Wrapper>
  );
};

export const Instagram = () => (
  <Suspense
    fallback={
      <Wrapper>
        <div className={styles.loading}>
          <Loader />
        </div>
      </Wrapper>
    }
  >
    <InstagramPosts />
  </Suspense>
);
