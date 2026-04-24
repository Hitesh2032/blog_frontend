import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/api/config";
import CreatePostForm from "./CreatePostForm";

export const metadata: Metadata = {
  title: "Create New Post",
  description: "Write and publish a new blog post.",
  alternates: { canonical: `${SITE_URL}/create-post` },
  robots: { index: false, follow: false },
};

export default function CreatePostPage() {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <nav className="text-sm text-zinc-500 mb-6">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-white transition-colors">
              Blog
            </Link>
          </li>
          <span aria-hidden>/</span>
          <li className="text-zinc-300">New Post</li>
        </ol>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Create New Post</h1>
        <p className="text-zinc-400 mt-1 text-sm">
          Fill in the details below to publish your post.
        </p>
      </div>

      {/* Form */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
        <CreatePostForm />
      </div>
    </div>
  );
}
