import type { MetadataRoute } from "next";
import { fetchPosts } from "@/lib/api/posts";
import { SITE_URL } from "@/lib/api/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: Awaited<ReturnType<typeof fetchPosts>>["posts"] = [];

  try {
    const result = await fetchPosts(1, 1000);
    posts = result.posts;
  } catch {
    // Backend may not be running during build; return homepage only
  }

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/post/${post.slug}`,
    lastModified: post.published_at ? new Date(post.published_at) : new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...postEntries,
  ];
}
