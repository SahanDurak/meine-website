# meine-website

Source code of my personal website: **[sahandurak.com](https://www.sahandurak.com)**

I like building things, with code and with my hands. I also like drawing. The site is built around that contrast: an engineer's drawing sheet that someone has been sketching on.

## What's on the site

| Area         | Content                                         |
| ------------ | ----------------------------------------------- |
| **Home**     | Short intro with a drawing that draws itself    |
| **About**    | Studies, work and projects                      |
| **Blog**     | Articles as MDX files in `content/blog/`        |
| **Creative** | Drawings, images and short videos, newest first |

## Design idea: "Engineer's Sketchbook"

Two layers overlap on every page:

- **Technical layer:** monospaced labels, hairlines, dimension lines, coordinates
- **Sketch layer:** ink and pencil lines, hand-drawn buttons and arrows, sketches that draw themselves

The handwriting on the site is my own, turned into a font called _Sahan Hand_. The full design rules are in [`docs/design-brief.md`](docs/design-brief.md).

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS
- MDX for blog posts, no database, no CMS, no login
- ESLint, Prettier, Playwright
- Hosted on Vercel, deployed automatically from `main`

## How I work on it

The site is also a learning project for working with AI agents and CI/CD:

- **Claude Code** with three subagents: `ui-designer`, `content-writer` and `code-reviewer`
- A hook formats every file Claude edits with Prettier
- `main` is protected: every change goes through a branch and a pull request
- **GitHub Actions** run lint, format check, typecheck, build and Playwright tests on every pull request

More details in the blog post [How this site is built](https://www.sahandurak.com/blog/how-this-site-is-built).

## Run it locally

Requirements: Node (version in `.nvmrc`, e.g. `nvm use`).

```bash
npm ci
npm run dev        # http://localhost:3000
```

Checks, as in CI:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run build
npx playwright install chromium   # once
npm run test:e2e
```

## Third-party design skills

The design skills `impeccable` ([pbakaus/impeccable](https://github.com/pbakaus/impeccable)) and `emil-design-eng` ([emilkowalski/skills](https://github.com/emilkowalski/skills)) are not part of this repository. They are listed in `skills-lock.json` and installed locally into `.claude/skills/`, which is ignored by Git for these two skills. Their licenses are in their own repositories.

## License

- **Code:** [MIT](LICENSE)
- **Content:** All texts, photos, drawings, videos and the _Sahan Hand_ font are © Sahan Durak, all rights reserved. They are not covered by the MIT license.
