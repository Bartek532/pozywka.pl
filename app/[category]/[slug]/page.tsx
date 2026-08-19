import { notFound } from "next/navigation";

import { Post } from "components/blog/posts/post/Post";
import { PostsSlider } from "components/blog/posts/slider/PostsSlider";
import { DEFAULT_METADATA, getMetadata } from "lib/metadata";
import { fetchPost, fetchPosts } from "lib/wordpress";
import { escapeHtml, isString } from "utils/functions";

import { CategoryParams } from "../layout";

interface PostParams {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams({ params }: CategoryParams) {
  const { category } = await params;
  const { posts } = await fetchPosts({ categories: [category] });

  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PostParams) {
  const { slug } = await params;
  const { post } = await fetchPost(slug);

  if (!post) return DEFAULT_METADATA;

  return getMetadata({
    title: post.title,
    description: escapeHtml(post.excerpt),
    ...(isString(post.acf.image) ? { image: post.acf.image } : {}),
  });
}

const PostPage = async ({ params }: PostParams) => {
  const { slug } = await params;
  const { post } = await fetchPost(slug);

  if (!post) return notFound();

  const { posts, tags } = await fetchPosts({ perPage: 11 });

  const isInNewestPosts = posts.some((item) => item.slug === slug);
  const newestPosts = isInNewestPosts
    ? posts.filter((item) => item.slug !== slug)
    : posts.slice(0, 10);

  return (
    <>
      <Post post={post} tags={tags} />
      <PostsSlider posts={newestPosts} tags={tags} title="Może Cię też zainteresować" />
    </>
  );
};

export default PostPage;
