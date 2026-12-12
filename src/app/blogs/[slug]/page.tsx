import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import GalleryRenderer from "@/components/GalleryRenderer";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { ArrowLeft, Clock, Calendar, User } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const blog = await prisma.blogPost.findUnique({
    where: { slug: params.slug },
  });
  if (!blog) return { title: "Article Not Found | Chapter One" };
  return {
    title: blog.seoTitle || `${blog.title} | Chapter One`,
    description: blog.seoDescription || blog.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const blog = await prisma.blogPost.findUnique({
    where: { slug: params.slug },
    include: {
      photos: { orderBy: { sortOrder: "asc" } },
      author: { select: { name: true } },
    },
  });

  if (!blog || blog.status !== "PUBLISHED") {
    notFound();
  }

  let tags: string[] = [];
  try {
    tags = JSON.parse(blog.tagsJson || "[]");
  } catch {}

  const relatedBlogs = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED", id: { not: blog.id } },
    take: 3,
    orderBy: { createdAt: "desc" },
  });

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <Link
        href="/blogs"
        className="inline-flex items-center gap-2 text-xs font-semibold text-brass-400 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Chapter One Journal</span>
      </Link>

      <header className="space-y-4 border-b border-oxford-800 pb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="px-2.5 py-1 rounded bg-oxford-900 border border-brass-400/30 text-brass-300 font-bold">
            {blog.category}
          </span>
          <span className="flex items-center gap-1 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-brass-400" />
            {blog.readingMinutes} min read
          </span>
          <span className="flex items-center gap-1 text-slate-400">
            <User className="w-3.5 h-3.5 text-brass-400" />
            {blog.author?.name || "Chapter One Team"}
          </span>
          {blog.publishedAt && (
            <span className="flex items-center gap-1 text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-brass-400" />
              {new Date(blog.publishedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          )}
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-50 leading-tight">
          {blog.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
          {blog.excerpt}
        </p>
      </header>

      {/* AI-Adapted Multi-Photo Gallery */}
      {blog.photos.length > 0 && (
        <GalleryRenderer
          photos={blog.photos}
          layoutPreference={blog.galleryLayout}
          titleFallback={blog.title}
        />
      )}

      {/* Markdown Article Body */}
      <div className="p-6 sm:p-10 rounded-2xl bg-oxford-900/60 border border-oxford-800">
        <MarkdownRenderer content={blog.contentMarkdown} />
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full bg-oxford-900 border border-oxford-800 text-xs font-mono text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Related Articles */}
      {relatedBlogs.length > 0 && (
        <section className="pt-10 border-t border-oxford-800 space-y-4">
          <h3 className="font-serif text-2xl font-bold text-slate-100">
            Continue Reading
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedBlogs.map((rel) => (
              <Link
                key={rel.id}
                href={`/blogs/${rel.slug}`}
                className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 hover:border-brass-400/50 space-y-2 transition-colors"
              >
                <span className="text-[10px] font-mono text-brass-300">
                  {rel.category}
                </span>
                <h4 className="font-serif text-sm font-bold text-slate-100 line-clamp-2">
                  {rel.title}
                </h4>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
