import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/metadata";
import { BookMetaLine } from "@/components/blog/book-meta";
import { getPublishedBook, getPublishedBooks } from "@/lib/books";

// Only reviews with a written text are prerendered. Unwritten entries (like
// any unknown slug) end in notFound().
export const instant = false;

export async function generateStaticParams() {
  const books = await getPublishedBooks();
  // Cache Components rejects an empty list. While no review has a text yet,
  // one placeholder slug is prerendered; it ends in notFound() below.
  if (books.length === 0) return [{ slug: "_" }];
  return books.map((book) => ({ slug: book.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/books/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const book = await getPublishedBook(slug);
  if (!book) return {};
  return pageMetadata({
    title: `${book.title} by ${book.author}`,
    description: `Sahan's notes on ${book.title} by ${book.author}.`,
    path: `/blog/books/${book.slug}`,
    type: "article",
  });
}

export default async function BookReviewPage({
  params,
}: PageProps<"/blog/books/[slug]">) {
  const { slug } = await params;
  const book = await getPublishedBook(slug);
  if (!book) notFound();

  const { Content } = book;

  return (
    <article className="flex flex-col gap-10 [--pen:var(--sea)]">
      <header className="flex flex-col gap-4">
        <Link
          href="/blog/books"
          className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 px-2 font-mono text-xs tracking-wider text-pencil uppercase fine:hover:text-ink"
        >
          <span aria-hidden="true">←</span> All books
        </Link>
        <h1 className="text-4xl leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-5xl">
          {book.title}
        </h1>
        <BookMetaLine book={book} />
      </header>
      <div className="flex max-w-prose flex-col">
        <Content />
      </div>
    </article>
  );
}
