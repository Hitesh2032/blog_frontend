import Link from "next/link";
import type { Metadata } from "next";
import { fetchPosts } from "@/lib/api/posts";
import { SITE_URL } from "@/lib/api/config";

const PAGE_SIZE = 5;

export const metadata: Metadata = {
  title: "Latest Posts",
  description: "Browse all articles and insights from The Blog.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    title: "Latest Posts | The Blog",
    description: "Browse all articles and insights from The Blog.",
    url: `${SITE_URL}/`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Latest Posts | The Blog",
    description: "Browse all articles and insights from The Blog.",
  },
};

interface HomePageProps {
  searchParams: Promise<{ page?: string; tag?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { page: pageParam, tag } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const { posts, total, totalPages } = await fetchPosts(page, PAGE_SIZE, tag);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "The Blog",
    url: `${SITE_URL}/`,
    description: "Browse all articles and insights from The Blog.",
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/post/${post.slug}`,
      author: { "@type": "Person", name: post.author },
      datePublished: post.published_at ?? undefined,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Blog</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{total} posts published</p>
        </div>
        <Link
          href="/create-post"
          className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-5 py-2.5 text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
        >
          + New Post
        </Link>
      </div>

      {tag && (
        <p className="mb-6 text-sm text-zinc-500">
          Filtered by tag:{" "}
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {tag}
          </span>{" "}
          <Link href="/" className="text-blue-600 underline">
            Clear
          </Link>
        </p>
      )}

      {posts.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-900 px-8 py-16 flex flex-col items-center text-center gap-4">
          <span className="text-6xl select-none" aria-hidden="true">
            ✍️
          </span>
          <h2 className="text-2xl font-bold text-white">No posts yet</h2>
          <p className="text-zinc-400 max-w-sm">
            {tag
              ? `No posts found for tag "${tag}". Try a different tag or clear the filter.`
              : "You have not published any blog posts yet. Start sharing your ideas with the world by creating your first post."}
          </p>
          {tag ? (
            <Link
              href="/"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-white text-zinc-900 px-6 py-3 text-sm font-semibold hover:bg-zinc-200 transition-colors"
            >
              Clear filter
            </Link>
          ) : (
            <Link
              href="/create-post"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-white text-zinc-900 px-6 py-3 text-sm font-semibold hover:bg-zinc-200 transition-colors"
            >
              + Create your first post
            </Link>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {posts.map((post) => (
            <li key={post.id} className="py-6">
              <article>
                <Link href={`/post/${post.slug}`} className="group">
                  <h2 className="text-xl font-semibold group-hover:text-blue-600 transition-colors mb-1">
                    {post.title}
                  </h2>
                </Link>

                <div className="flex flex-wrap gap-3 text-xs text-zinc-500 mb-3">
                  <span>By {post.author}</span>
                  {post.published_at && (
                    <time dateTime={post.published_at}>
                      {new Date(post.published_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  )}
                </div>

                {post.excerpt && (
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed mb-3">
                    {post.excerpt}
                  </p>
                )}

                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.tags.map((t) => (
                      <Link
                        key={t}
                        href={`/?tag=${encodeURIComponent(t)}`}
                        className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                      >
                        #{t}
                      </Link>
                    ))}
                  </div>
                )}

                <Link
                  href={`/post/${post.slug}`}
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Read more →
                </Link>
              </article>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-2 mt-10"
        >
          {page > 1 && (
            <Link
              href={
                tag ? `/?page=${page - 1}&tag=${tag}` : `/?page=${page - 1}`
              }
              className="px-4 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              ← Previous
            </Link>
          )}

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={tag ? `/?page=${p}&tag=${tag}` : `/?page=${p}`}
              aria-current={p === page ? "page" : undefined}
              className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                p === page
                  ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100"
                  : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {p}
            </Link>
          ))}

          {page < totalPages && (
            <Link
              href={
                tag ? `/?page=${page + 1}&tag=${tag}` : `/?page=${page + 1}`
              }
              className="px-4 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Next →
            </Link>
          )}
        </nav>
      )}

      <p className="text-center text-xs text-zinc-400 mt-4">
        Showing {posts.length} of {total} posts
      </p>
    </>
  );
}
