import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { BookMetaLine } from "@/components/blog/book-meta";
import { PostList } from "@/components/blog/post-list";
import { PencilStroke } from "@/components/pencil-stroke";
import { getPublishedBookMetas } from "@/lib/books";

export const metadata: Metadata = pageMetadata({
  title: "Books",
  description: "Books Sahan is reading and has read, with his own notes.",
  path: "/blog/books",
});

export default async function BooksPage() {
  const books = await getPublishedBookMetas();

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-3">
        <Link
          href="/blog"
          className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 px-2 font-mono text-xs tracking-wider text-pencil uppercase fine:hover:text-ink"
        >
          <span aria-hidden="true">←</span> Blog
        </Link>
        <h1 className="text-4xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-5xl">
          <PencilStroke tone="sea">Books</PencilStroke>
        </h1>
        <p className="text-pencil">
          Currently reading first, then read books, newest year first.
        </p>
      </section>
      <PostList
        label="Books"
        emptyText="No book reviews yet."
        entries={books.map((book) => ({
          key: book.slug,
          href: `/blog/books/${book.slug}`,
          title: book.title,
          meta: <BookMetaLine book={book} />,
        }))}
      />
    </div>
  );
}
