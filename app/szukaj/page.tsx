import { FeaturedPost } from "components/blog/posts/featured/FeaturedPost";
import { Posts } from "components/blog/posts/Posts";
import { PostsSlider } from "components/blog/posts/slider/PostsSlider";
import { getMetadata } from "lib/metadata";
import { fetchCategories, fetchPosts, fetchTags } from "lib/wordpress";
import { Category, Tag } from "types";
import { QUERY_SEPARATOR } from "utils/consts";
import { getSearchParam } from "utils/functions";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const getTitle = (categories: Category[], tags: Tag[], query?: string) =>
  query
    ? `"${query}"`
    : tags.length
    ? tags.map((tag) => `#${tag.name.replace(/\s/g, "")}`).join(", ")
    : categories.length
    ? categories.map((category) => category.name).join(", ")
    : "Wszystkie artykuły";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const resolvedSearchParams = await searchParams;
  const categories = await fetchCategories();
  const tags = await fetchTags();
  const query = getSearchParam(resolvedSearchParams, "q");
  const tagsParam = getSearchParam(resolvedSearchParams, "tags");
  const categoriesParam = getSearchParam(resolvedSearchParams, "categories");

  const desiredTags = tags.filter(({ slug }) => tagsParam?.split(QUERY_SEPARATOR).includes(slug));

  const desiredCategories = categories.filter(({ slug }) =>
    categoriesParam?.split(QUERY_SEPARATOR).includes(slug),
  );

  return getMetadata({
    title: getTitle(desiredCategories, desiredTags, query),
  });
}

const SearchPage = async ({ searchParams }: { searchParams: SearchParams }) => {
  const resolvedSearchParams = await searchParams;
  const query = getSearchParam(resolvedSearchParams, "q");
  const tagsParam = getSearchParam(resolvedSearchParams, "tags");
  const categoriesParam = getSearchParam(resolvedSearchParams, "categories");

  const { posts, tags, categories } = await fetchPosts({
    ...(categoriesParam ? { categories: categoriesParam.split(QUERY_SEPARATOR) } : {}),
    ...(tagsParam ? { tags: tagsParam.split(QUERY_SEPARATOR) } : {}),
    ...(query ? { query } : {}),
    perPage: 11,
  });

  const desiredTags = tags.filter(({ slug }) => tagsParam?.split(QUERY_SEPARATOR).includes(slug));

  const desiredCategories = categories.filter(({ slug }) =>
    categoriesParam?.split(QUERY_SEPARATOR).includes(slug),
  );

  const { posts: newestPosts } = await fetchPosts({ perPage: 10 });
  const title = getTitle(desiredCategories, desiredTags, query);

  return (
    <>
      {posts[0] && <FeaturedPost post={posts[0]} title={title} />}
      <Posts
        posts={posts}
        tags={desiredTags}
        categories={desiredCategories}
        {...(query ? { query } : {})}
      />
      <PostsSlider title="Najnowsze" posts={newestPosts} tags={tags} />
    </>
  );
};

export default SearchPage;
