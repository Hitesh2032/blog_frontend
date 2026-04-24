export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  published_at: string | null;
  tags: string[];
  author: string;
}

export interface PaginatedPosts {
  posts: Post[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
