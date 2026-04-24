import { API_BASE_URL } from "./config";
import type { PaginatedPosts, Post } from "./types";

export interface CreatePostInput {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  author: string;
  published_at?: string | null;
  tags?: string[];
}

/**
 * Fetch a paginated list of posts from the backend.
 * The backend returns all posts; pagination is applied here.
 */
export async function fetchPosts(
  page = 1,
  pageSize = 5,
  tag?: string,
): Promise<PaginatedPosts> {
  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);

  const url = `${API_BASE_URL}/posts${params.size ? `?${params.toString()}` : ""}`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch posts (${res.status})`);
  }

  const allPosts: Post[] = await res.json();
  const total = allPosts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const posts = allPosts.slice(start, start + pageSize);

  return { posts, total, page: safePage, pageSize, totalPages };
}

/**
 * Fetch a single post by its slug.
 * Throws an error if the post is not found (404) or request fails.
 */
export async function fetchPostBySlug(slug: string): Promise<Post> {
  const res = await fetch(`${API_BASE_URL}/posts/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Post "${slug}" not found (${res.status})`);
  }

  return res.json() as Promise<Post>;
}

/**
 * Create a new post by calling POST /posts on the backend.
 */
export async function createPost(input: CreatePostInput): Promise<Post> {
  const res = await fetch(`${API_BASE_URL}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message: string =
      (body as { message?: string }).message ??
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return res.json() as Promise<Post>;
}
