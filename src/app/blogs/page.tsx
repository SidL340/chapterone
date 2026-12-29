import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseAiDesignConfig, resolveGridCardClasses } from "@/lib/ai-layout";
import { FileText, Clock, Images, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editorial Blogs & Exam Guides | Chapter One Nepal",
  description:
    "Study routines, Lok Sewa & CEE/IOE preparation guides, campus photo essays, and topper interviews from Chapter One.",
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams?: { category?: string };
}) {
  const activeCategory = searchParams?.category || "ALL";

  const [allCategories, blogs, settings] = await Promise.all([
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      select: { category: true },
      distinct: ["category"],
    }),
    prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        ...(activeCategory !== "ALL" ? { category: activeCategory } : {}),
      },
      include: {
        photos: { orderBy: { sortOrder: "asc" } },
        author: { select: { name: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const aiConfig = parseAiDesignConfig(settings?.aiDesignConfigJson);
  const categories = ["ALL", ...allCategories.map((c) => c.category)];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="space-y-3 max-w-3xl border-b-2 border-classroom-mintBorder pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-classroom-mint border border-classroom-mintBorder text-xs font-mono font-bold text-classroom-forest">
          <FileText className="w-3.5 h-3.5" />
          <span>Chapter One Journal • {blogs.length} Articles</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-classroom-forestDark">
          Blogs, Campus Stories & Exam Strategies
        </h1>
        <p className="text-sm sm:text-base text-classroom-bodyInk leading-relaxed">
          Multi-photo essays, syllabus strategy guides, and announcements published directly by our mentors and editorial team.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={cat === "ALL" ? "/blogs" : `/blogs?category=${encodeURIComponent(cat)}`}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeCategory === cat
                ? "bg-classroom-forest text-white font-bold shadow-sm"
                : "bg-white border border-classroom-mintBorder text-classroom-forest hover:bg-classroom-mint"
            }`}
          >
            {cat === "ALL" ? "All Articles" : cat}
          </Link>
        ))}
      </div>

      {blogs.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border-2 border-classroom-mintBorder text-center text-sm text-classroom-sageInk">
          No published blog posts yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {blogs.map((blog, idx) => {
            const cover =
              blog.photos.find((p) => p.isCover) || blog.photos[0] || null;
            const colClass = resolveGridCardClasses(
              blogs.length,
              idx,
              aiConfig.density
            );

            return (
              <Link
                key={blog.id}
                href={`/blogs/${blog.slug}`}
                className={`${colClass} rounded-2xl bg-white border-2 border-classroom-mintBorder hover:border-classroom-forest overflow-hidden shadow-md flex flex-col justify-between group transition-all`}
              >
                <div>
                  {cover && (
                    <div className="relative aspect-[16/10] w-full bg-classroom-cream overflow-hidden">
                      <img
                        src={cover.url}
                        alt={cover.altText || blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-classroom-forestDark/90 border border-classroom-forest text-[10px] font-mono text-brass-300 font-bold">
                        {blog.category}
                      </span>
                      {blog.photos.length > 1 && (
                        <span className="absolute bottom-3 right-3 px-2 py-1 rounded bg-black/75 text-[10px] font-mono text-white flex items-center gap-1">
                          <Images className="w-3 h-3 text-brass-300" />
                          <span>{blog.photos.length} Photos</span>
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-3 text-[11px] font-mono text-classroom-sageInk">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-classroom-forest" />
                        {blog.readingMinutes} min read
                      </span>
                      <span>•</span>
                      <span>{blog.author?.name || "Chapter One Editorial"}</span>
                    </div>

                    <h2 className="font-serif text-xl font-bold text-classroom-forestDark group-hover:text-classroom-forest transition-colors leading-snug">
                      {blog.title}
                    </h2>

                    <p className="text-xs text-classroom-bodyInk line-clamp-3 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-5 pt-2 flex items-center gap-1 text-xs font-bold text-classroom-forest">
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
