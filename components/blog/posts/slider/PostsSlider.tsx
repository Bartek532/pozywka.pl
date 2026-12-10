"use client";

import Link from "next/link";
import { memo, useEffect, useRef } from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

import { PostTile } from "components/blog/posts/tile/PostTile";

import styles from "./PostsSlider.module.scss";

import type { Tag, PostTileWithPlaceholder } from "types";

type PostsSliderProps = {
  readonly title: string;
  readonly posts: PostTileWithPlaceholder[];
  readonly tags: Tag[];
};

const responsive = {
  desktop: {
    breakpoint: { max: 3000, min: 1401 },
    items: 2.5,
  },
  desktopSmall: {
    breakpoint: { max: 1400, min: 1141 },
    items: 2,
  },
  tablet: {
    breakpoint: { max: 1140, min: 993 },
    items: 1.5,
  },
  tabletSmall: {
    breakpoint: { max: 992, min: 701 },
    items: 2,
  },
  mobile: {
    breakpoint: { max: 700, min: 0 },
    items: 1,
  },
};

export const PostsSlider = memo<PostsSliderProps>(({ title, posts, tags }) => {
  const tag = tags.find(({ name }) => name === title);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) {
      return;
    }

    const syncFocusability = () => {
      carousel.querySelectorAll<HTMLAnchorElement>("li a").forEach((link) => {
        link.tabIndex = link.closest('li[aria-hidden="true"]') ? -1 : 0;
      });
    };

    syncFocusability();
    const observer = new MutationObserver(syncFocusability);
    observer.observe(carousel, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-hidden"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>
        {tag ? (
          <Link href={`/szukaj?tags=${tag.slug}`}>#{title}</Link>
        ) : (
          <span className={styles.plain}>{title}</span>
        )}
      </h2>
      <div className={styles.carousel} ref={carouselRef}>
        <Carousel
          swipeable
          draggable
          responsive={responsive}
          transitionDuration={500}
          removeArrowOnDeviceType={["tablet", "mobile"]}
        >
          {posts.map((post) => (
            <PostTile post={post} key={post.id} />
          ))}
        </Carousel>
      </div>
    </section>
  );
});

PostsSlider.displayName = "PostsSlider";
