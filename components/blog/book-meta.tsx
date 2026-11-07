import { statusLabel, type BookMeta } from "@/lib/books";

type BookMetaLineProps = {
  book: Pick<BookMeta, "author" | "status" | "year">;
  /** Adds the "Books" category label (blog index), as in article rows. */
  showCategory?: boolean;
};

// Technical layer: author, status and year as one mono line.
export function BookMetaLine({
  book,
  showCategory = false,
}: BookMetaLineProps) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tracking-wider text-pencil uppercase">
      {showCategory && (
        <>
          <span data-category="books">Books</span>
          <span aria-hidden="true">/</span>
        </>
      )}
      <span>{book.author}</span>
      <span aria-hidden="true">/</span>
      <span data-status={book.status}>{statusLabel[book.status]}</span>
      <span aria-hidden="true">/</span>
      <span className="tabular-nums">{book.year}</span>
    </p>
  );
}
