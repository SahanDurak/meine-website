import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { BookMetaLine } from "@/components/blog/book-meta";
import { PostList, type PostListEntry } from "@/components/blog/post-list";
import { PostMetaLine } from "@/components/blog/post-meta";
import { PencilStroke } from "@/components/pencil-stroke";
import { getPublishedPostMetas } from "@/lib/blog";
import { getPublishedBookMetas } from "@/lib/books";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Articles and book reviews by Sahan, newest first.",
  path: "/blog",
});

type SortableEntry = PostListEntry & { sortDate: string };

export default async function BlogPage() {
  const [posts, books] = await Promise.all([
    getPublishedPostMetas(),
    getPublishedBookMetas(),
  ]);

  // Reviews only have a year, so they sort as the start of that year.
  const entries: SortableEntry[] = [
    ...posts.map((post) => ({
      key: `post-${post.slug}`,
      href: `/blog/${post.slug}`,
      title: post.title,
      meta: <PostMetaLine post={post} />,
      summary: post.description,
      sortDate: post.date,
    })),
    ...books.map((book) => ({
      key: `book-${book.slug}`,
      href: `/blog/books/${book.slug}`,
      title: book.title,
      meta: <BookMetaLine book={book} showCategory />,
      sortDate: `${book.year}-01-01`,
    })),
  ].sort(
    (a, b) =>
      b.sortDate.localeCompare(a.sortDate) || a.key.localeCompare(b.key),
  );

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-3">
        <h1 className="text-4xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-5xl">
          <PencilStroke tone="sea">Blog</PencilStroke>
        </h1>
        <p className="text-pencil">Articles and book reviews, newest first.</p>
        <Link
          href="/blog/books"
          className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 px-2 font-mono text-xs tracking-wider text-pencil uppercase fine:hover:text-ink"
        >
          Books <span aria-hidden="true">→</span>
        </Link>
      </section>
      <PostList entries={entries} label="Articles" />
    </div>
  );
}
