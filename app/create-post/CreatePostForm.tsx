"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createPost } from "@/lib/api/posts";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CreatePostForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [author, setAuthor] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setTitle(val);
      if (!slugManual) setSlug(slugify(val));
    },
    [slugManual],
  );

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugManual(true);
    setSlug(e.target.value);
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const post = await createPost({
        title: title.trim(),
        slug: slug.trim(),
        content: content.trim(),
        excerpt: excerpt.trim(),
        author: author.trim(),
        published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
        tags,
      });
      router.push(`/post/${post.slug}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/30 transition";
  const labelClass = "block text-sm font-medium text-zinc-300 mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-700 bg-red-950/60 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className={labelClass}>
          Title <span className="text-red-400">*</span>
        </label>
        <input
          id="title"
          type="text"
          required
          placeholder="My awesome post"
          value={title}
          onChange={handleTitleChange}
          className={inputClass}
        />
      </div>

      {/* Slug */}
      <div>
        <label htmlFor="slug" className={labelClass}>
          Slug <span className="text-red-400">*</span>
          <span className="ml-2 text-xs text-zinc-500 font-normal">
            (auto-generated from title)
          </span>
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-4 flex items-center text-zinc-500 text-sm select-none">
            /post/
          </span>
          <input
            id="slug"
            type="text"
            required
            placeholder="my-awesome-post"
            value={slug}
            onChange={handleSlugChange}
            className={`${inputClass} pl-14`}
          />
        </div>
      </div>

      {/* Author */}
      <div>
        <label htmlFor="author" className={labelClass}>
          Author <span className="text-red-400">*</span>
        </label>
        <input
          id="author"
          type="text"
          required
          placeholder="Jane Doe"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Excerpt */}
      <div>
        <label htmlFor="excerpt" className={labelClass}>
          Excerpt <span className="text-red-400">*</span>
          <span className="ml-2 text-xs text-zinc-500 font-normal">
            (short summary shown on listing page)
          </span>
        </label>
        <textarea
          id="excerpt"
          required
          rows={2}
          placeholder="A brief description of the post…"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Content */}
      <div>
        <label htmlFor="content" className={labelClass}>
          Content <span className="text-red-400">*</span>
        </label>
        <textarea
          id="content"
          required
          rows={12}
          placeholder="Write your post content here…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={`${inputClass} resize-y`}
        />
        <p className="mt-1 text-xs text-zinc-500">
          {content.trim().split(/\s+/).filter(Boolean).length} words
        </p>
      </div>

      {/* Published At */}
      <div>
        <label htmlFor="published_at" className={labelClass}>
          Publish date
          <span className="ml-2 text-xs text-zinc-500 font-normal">
            (optional — leave blank to save as draft)
          </span>
        </label>
        <input
          id="published_at"
          type="datetime-local"
          value={publishedAt}
          onChange={(e) => setPublishedAt(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="tags" className={labelClass}>
          Tags
          <span className="ml-2 text-xs text-zinc-500 font-normal">
            (press Enter or comma to add)
          </span>
        </label>
        <div className="flex gap-2">
          <input
            id="tags"
            type="text"
            placeholder="e.g. javascript"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            className={`${inputClass} flex-1`}
          />
          <button
            type="button"
            onClick={addTag}
            className="px-4 py-2 rounded-lg border border-zinc-600 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            Add
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {tags.map((t) => (
              <span
                key={t}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-xs text-zinc-300"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => removeTag(t)}
                  aria-label={`Remove tag ${t}`}
                  className="text-zinc-500 hover:text-red-400 transition-colors leading-none"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-white text-zinc-900 px-7 py-3 text-sm font-semibold hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? "Publishing…" : "Publish Post"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-5 py-3 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
