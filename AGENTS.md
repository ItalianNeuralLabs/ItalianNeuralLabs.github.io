# AGENTS.md

Static bilingual blog for Italian Neural Labs, hosted on GitHub Pages.

## Stack

- Astro 7 (static output, no adapter), MDX (`@astrojs/mdx`), Sitemap, RSS — see `astro.config.mjs`. Markdown processor is Sätteri (`@astrojs/markdown-satteri`, Astro 7 default) — **not** the legacy unified/remark/rehype pipeline, so `remark-*`/`rehype-*` plugins don't apply.
- Svelte 5 interactive islands via `@astrojs/svelte` (`svelte.config.js` uses `vitePreprocess()`); components in `src/components/svelte/`
- Tailwind CSS v4 via `@tailwindcss/vite` (`src/styles/global.css`, CSS-first `@theme`/`@plugin`)
- Package manager: **Bun 1.4.3** (`packageManager` field in `package.json`, `bun.lock` committed). Never use npm/pnpm/yarn.

## Commands

```bash
bun install --frozen-lockfile
bun run dev      # dev server; drafts are visible only here
bun run check    # astro check — must pass before committing
bun run build    # production build to dist/ (drafts excluded)
bun run preview
```

Runtime note: Astro 7's CLI requires Node `>=22.23.4`. The maintainer's local
Node may be older; locally `bun --bun run <script>` works around the gate.
CI (`.github/workflows/`) uses Bun for packages + Node 24 as the Astro runtime.

## i18n rules

- **Italian is the default locale, served unprefixed** (`/`, `/blog/…`); English lives under `/en/…` (`prefixDefaultLocale: false`, locales `['it', 'en']`).
- One implementation per page type in `src/components/pages/` taking a `lang` prop; `src/pages/` files are thin EN/IT wrappers. Keep them in sync.
- UI strings: `src/lib/i18n.ts` (`UI.it` / `UI.en`). Path helpers: `src/lib/blog.ts` (`localizedPath`, `postPath`) — never hand-build `/en/` prefixes.
- Posts: `src/content/blog/{it,en}/<slug>.mdx`. **Same slug in both folders = translation pair** (drives the language switcher link and hreflang). Renaming one side breaks pairing.
- `BaseLayout`/`Header` emit hreflang alternates and a same-path language switcher — pass `alternate={false}` for pages without a counterpart (e.g. 404), so no hreflang is emitted and the switcher falls back to the other locale's home.
- Post pages pass `postWide` to `BaseLayout` (propagated to `Header`/`Footer`): content column `max-w-6xl` (1152px) instead of the default `max-w-3xl` (768px), giving the prose + sticky TOC more lateral room. All other pages keep the `max-w-3xl` main column (Header/Footer default to `max-w-5xl`). `wide` is a different prop — full-width main with no container, used by the home page, which handles its own `max-w-5xl` sections; the two are mutually exclusive.

## Content rules

Frontmatter schema is in `src/content.config.ts`: `title`, `description`,
`pubDate`, optional `updatedDate`, `tags` (default `[]`), `draft`
(default `false`), `author` (default `Italian Neural Labs`). Dates: `YYYY-MM-DD`.

`draft: true` posts are excluded from production builds (lists, post pages,
RSS, sitemap) by `getPosts()` in `src/lib/blog.ts`, but visible in dev.

## Math

- LaTeX math in posts, rendered to HTML+MathML at **build time with KaTeX** (no client JS). Sätteri parses (`features: { math: true }` in `astro.config.mjs`); `plugins/satteri-katex.js` is a small vendored MDAST plugin that renders each math node. It must stay an **MDAST** plugin: Astro's highlighter runs before HAST plugins and would claim display math (`<pre><code>`) as a plaintext code block.
- Syntax: inline `$E = mc^2$`, display `$$…$$` on its own lines. Escape a literal dollar as `\$`; `$…$` inside code spans/fences stays literal. A malformed expression doesn't break the build — it renders as a red `katex-error` span showing the source.
- KaTeX CSS+fonts are imported only by `src/components/pages/PostPage.astro`, so non-post pages don't pay for them; display equations scroll horizontally on narrow viewports (`.prose .katex-display` in `src/styles/global.css`).

## Deployment

- `.github/workflows/deploy.yml`: official `withastro/action@v6` (detects `bun.lock`; pinned `package-manager: bun@1.4.3`, `node-version: 24`) + `actions/deploy-pages@v5`, on push to `main`.
- `.github/workflows/ci.yml`: `bun ci` + `astro check` + build on PRs.
- GitHub Pages source must be set to *GitHub Actions* in repo Settings (one-time, not in code).
- This is a `<org>.github.io` user-site repo: served from `/`, so `astro.config.mjs` sets `site` but **no `base`**. Don't add a base path.

## House rules

- Machine: Ubuntu, shell bash. Don't read `.env` (private).
- Never commit `dist/`, `.astro/`, `node_modules/` (already in `.gitignore`); do commit `bun.lock`.
- TypeScript is pinned to `^6` because `@astrojs/check` and `@astrojs/svelte` peers require `^5 || ^6` — don't upgrade to TS 7 until those peers allow it.
- Keep the surface minimal: new pages follow the wrapper + shared-component pattern; new interactivity goes in small Svelte 5 rune-based islands with a conservative `client:*` directive.
