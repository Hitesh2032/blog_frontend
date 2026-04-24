import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { fetchPostBySlug } from "@/lib/api/posts";
import { SITE_URL } from "@/lib/api/config";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await fetchPostBySlug(slug);
    const canonicalUrl = `${SITE_URL}/post/${slug}`;
    return {
      title: post.title,
      description: post.excerpt,
      keywords: post.tags,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        title: post.title,
        description: post.excerpt,
        url: canonicalUrl,
        type: "article",
        publishedTime: post.published_at ?? undefined,
        authors: [post.author],
        tags: post.tags,
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.excerpt,
      },
    };
  } catch {
    return { title: "Post Not Found" };
  }
}

function readingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;

  let post;
  try {
    post = await fetchPostBySlug(slug);
  } catch {
    notFound();
  }

  const minutes = readingTime(post.content);
  const canonicalUrl = `${SITE_URL}/post/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    author: { "@type": "Person", name: post.author },
    datePublished: post.published_at ?? undefined,
    keywords: post.tags.join(", "),
    url: canonicalUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    publisher: { "@type": "Organization", name: "The Blog" },
    timeRequired: `PT${minutes}M`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-500 mb-6">
        <ol
          className="flex items-center gap-2"
          itemScope
          itemType="https://schema.org/BreadcrumbList"
        >
          <li itemScope itemType="https://schema.org/ListItem" itemProp="item">
            <Link href="/" className="hover:underline" itemProp="name">
              Home
            </Link>
            <meta itemProp="position" content="1" />
          </li>
          <span aria-hidden>/</span>
          <li itemScope itemType="https://schema.org/ListItem" itemProp="item">
            <span
              className="text-zinc-700 dark:text-zinc-300"
              itemProp="name"
            >
              {post.title}
            </span>
            <meta itemProp="position" content="2" />
          </li>
        </ol>
      </nav>

      <article itemScope itemType="https://schema.org/BlogPosting">
        <header className="mb-8">
          <h1
            itemProp="headline"
            className="text-4xl font-bold leading-tight mb-4"
          >
            {post.title}
          </h1>

          <div className="flex flex-wrap gap-4 text-sm text-zinc-500 mb-4">
            <span itemProp="author" itemScope itemType="https://schema.org/Person">
              By{" "}
              <span
                itemProp="name"
                className="font-medium text-zinc-700 dark:text-zinc-300"
              >
                {post.author}
              </span>
            </span>

            {post.published_at && (
              <time itemProp="datePublished" dateTime={post.published_at}>
                {new Date(post.published_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            )}

            <span>{minutes} min read</span>
          </div>

          {post.excerpt && (
            <p
              itemProp="description"
              className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed border-l-4 border-zinc-300 dark:border-zinc-600 pl-4"
            >
              {post.excerpt}
            </p>
          )}

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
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
        </header>

        <div
          itemProp="articleBody"
          className="text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap text-base"
        >
          {post.content}
        </div>
      </article>

      <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← Back to all posts
        </Link>
      </div>
    </>
  );
}
