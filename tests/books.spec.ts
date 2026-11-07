import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

type BookFile = { slug: string; title: string; status: string; year: number };

const directory = path.join(process.cwd(), "content", "blog", "books");

// Reads the review files directly, so the tests follow the content: a review
// is published once it has a body below the frontmatter.
function readBooks(): { published: BookFile[]; unpublished: BookFile[] } {
  const published: BookFile[] = [];
  const unpublished: BookFile[] = [];
  for (const name of readdirSync(directory)) {
    if (!name.endsWith(".mdx")) continue;
    const source = readFileSync(path.join(directory, name), "utf8");
    const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---/, "").trim();
    const field = (key: string) =>
      source.match(
        new RegExp(`^${key}:\\s*"?([^"\\r\\n]+)"?\\s*$`, "m"),
      )?.[1] ?? "";
    const book = {
      slug: name.replace(/\.mdx$/, ""),
      title: field("title"),
      status: field("status"),
      year: Number(field("year")),
    };
    (body === "" ? unpublished : published).push(book);
  }
  return { published, unpublished };
}

const { published, unpublished } = readBooks();

test("/blog/books lists published reviews, currently reading first", async ({
  page,
}) => {
  const response = await page.goto("/blog/books");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("main").getByRole("heading", { level: 1, name: "Books" }),
  ).toBeVisible();

  const rows = page.getByRole("list", { name: "Books" }).getByRole("listitem");
  await expect(rows).toHaveCount(published.length);

  const expected = [...published]
    .sort(
      (a, b) =>
        Number(b.status === "reading") - Number(a.status === "reading") ||
        b.year - a.year ||
        a.title.localeCompare(b.title),
    )
    .map((book) => book.title);
  const titles = await rows.locator("a > span:nth-of-type(1)").allInnerTexts();
  expect(titles.map((title) => title.trim())).toEqual(expected);
});

test("a review page shows title, author, status and year", async ({ page }) => {
  test.skip(
    published.length === 0,
    "No review has a written text yet, so there is no page to open.",
  );
  const [book] = published;

  const response = await page.goto(`/blog/books/${book.slug}`);
  expect(response?.status()).toBe(200);

  const main = page.getByRole("main");
  await expect(
    main.getByRole("heading", { level: 1, name: book.title }),
  ).toBeVisible();
  await expect(main.locator("[data-status]")).toHaveAttribute(
    "data-status",
    book.status,
  );
  await expect(main).toContainText(String(book.year));

  // "Blog" stays the current page below /blog/books (issue #14).
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link", { name: "Blog" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("reviews appear in the blog index with a Books label", async ({
  page,
}) => {
  test.skip(published.length === 0, "No published review yet.");
  const [book] = published;

  await page.goto("/blog");
  const row = page
    .getByRole("list", { name: "Articles" })
    .getByRole("listitem")
    .filter({ hasText: book.title });
  await expect(row.getByText("Books", { exact: true })).toBeVisible();
  await row.getByRole("link").click();
  await expect(page).toHaveURL(`/blog/books/${book.slug}`);
});

test("reviews without a written text are not published", async ({ page }) => {
  for (const book of unpublished) {
    await page.goto("/blog/books");
    await expect(
      page.locator(`a[href="/blog/books/${book.slug}"]`),
    ).toHaveCount(0);
    const response = await page.goto(`/blog/books/${book.slug}`);
    expect(response?.status()).toBe(404);
  }
});
