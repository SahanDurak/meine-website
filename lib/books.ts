import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { MDXContent } from "mdx/types";

export type BookStatus = "reading" | "read";

export const statusLabel: Record<BookStatus, string> = {
  reading: "Currently reading",
  read: "Read",
};

export type BookFrontmatter = {
  title: string;
  author: string;
  status: BookStatus;
  year: number;
};

export type BookMeta = BookFrontmatter & {
  slug: string;
};

export type Book = BookMeta & {
  Content: MDXContent;
};

type MdxModule = {
  default: MDXContent;
  frontmatter?: unknown;
};

const booksDirectory = path.join(process.cwd(), "content", "blog", "books");

function fail(slug: string, message: string): never {
  throw new Error(`content/blog/books/${slug}.mdx: ${message}`);
}

// Runs at build time: a missing or invalid field fails the build.
function parseFrontmatter(slug: string, data: unknown): BookFrontmatter {
  if (typeof data !== "object" || data === null) {
    fail(slug, "frontmatter is missing");
  }
  const { title, author, status, year } = data as Record<string, unknown>;

  if (typeof title !== "string" || title.trim() === "") {
    fail(slug, "`title` must be a non-empty string");
  }
  if (typeof author !== "string" || author.trim() === "") {
    fail(slug, "`author` must be a non-empty string");
  }
  if (status !== "read" && status !== "reading") {
    fail(slug, '`status` must be "read" or "reading"');
  }
  if (
    typeof year !== "number" ||
    !Number.isInteger(year) ||
    year < 1900 ||
    year > 2100
  ) {
    fail(slug, "`year` must be a four-digit year like 2026");
  }

  return { title, author, status, year };
}

function getAllSlugs(): string[] {
  return readdirSync(booksDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
    .map((entry) => entry.name.replace(/\.mdx$/, ""));
}

// A review is published only once Sahan has written a text: entries that
// hold nothing but frontmatter stay hidden (no placeholder text anywhere).
function hasWrittenText(slug: string): boolean {
  const source = readFileSync(path.join(booksDirectory, `${slug}.mdx`), "utf8");
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---/, "");
  return body.trim() !== "";
}

async function loadBook(slug: string): Promise<Book> {
  const mdx = (await import(`@/content/blog/books/${slug}.mdx`)) as MdxModule;
  const frontmatter = parseFrontmatter(slug, mdx.frontmatter);
  return { ...frontmatter, slug, Content: mdx.default };
}

// "Currently reading" first, then read books; newest year first.
function compareBooks(a: BookMeta, b: BookMeta): number {
  if (a.status !== b.status) return a.status === "reading" ? -1 : 1;
  return b.year - a.year || a.title.localeCompare(b.title);
}

// All files are loaded (so invalid frontmatter always fails the build), but
// only entries with a written text are returned.
export async function getPublishedBooks(): Promise<Book[]> {
  const slugs = getAllSlugs();
  const books = await Promise.all(slugs.map(loadBook));
  return books.filter((book) => hasWrittenText(book.slug)).sort(compareBooks);
}

// Metadata only, without the MDX component (plain data for lists).
export async function getPublishedBookMetas(): Promise<BookMeta[]> {
  const books = await getPublishedBooks();
  return books.map(({ slug, title, author, status, year }) => ({
    slug,
    title,
    author,
    status,
    year,
  }));
}

export async function getPublishedBook(slug: string): Promise<Book | null> {
  const books = await getPublishedBooks();
  return books.find((book) => book.slug === slug) ?? null;
}
