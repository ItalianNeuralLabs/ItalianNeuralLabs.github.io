# Italian Neural Labs — Blog

Blog statico per [Italian Neural Labs](https://italianneuralabs.github.io),
costruito con **Astro 7** e pagine statiche, isole interattive **Svelte 5**,
stile con **Tailwind CSS v4**, pacchetti con **Bun** e deploy su
**GitHub Pages** tramite GitHub Actions.

Il sito è bilingue: l'italiano è la lingua di default (`/`, `/blog/…`) e
l'inglese vive sotto `/en/…`.

## Prerequisiti

- [Bun](https://bun.sh) `1.4.3` (il package manager; è anche pinnato in
  `package.json` come campo `packageManager`)
- Node.js `>=22.23.4` — richiesto dalla CLI di Astro 7. Se il vostro Node è
  più vecchio, potete comunque usare il runtime di Bun:
  `bun --bun run dev` (in CI viene usato Node 24).

## Sviluppo locale

```bash
bun install --frozen-lockfile   # installa le dipendenze da bun.lock
bun run dev                      # server di sviluppo (con le bozze visibili)
bun run check                    # type-check con astro check
bun run build                    # build di produzione in dist/
bun run preview                  # anteprima della build di produzione
```

## Scrivere un articolo

Gli articoli sono file MDX in `src/content/blog/<lingua>/<slug>.mdx`
(`it` oppure `en`). Frontmatter:

```mdx
---
title: 'Titolo dell’articolo'
description: 'Breve descrizione, usata anche per SEO e RSS.'
pubDate: 2026-12-11
updatedDate: 2026-12-12   # opzionale
tags: ['reti-neurali', 'tutorial']
draft: true               # opzionale: escluso dalla build di produzione
---
```

Convenzioni:

- **Coppie di traduzione:** stesso `<slug>` in `it/` e `en/` → il sito
  collega automaticamente le due versioni (selettore lingua, `hreflang`).
  Se le lingue hanno slug diversi, il collegamento non viene generato.
- **Bozze:** `draft: true` → visibili solo con `bun run dev`, mai in
  produzione (né nelle liste, né in RSS/sitemap).
- **Componenti nelle pagine:** in MDX puoi importare componenti Svelte da
  `src/components/svelte/` (vedi `interactive-demo.mdx` come esempio).

## Struttura

```
src/
  content/blog/{it,en}/     articoli MDX
  content.config.ts         schema della collection "blog"
  lib/blog.ts               helper: lingue, percorsi localizzati, getPosts()
  lib/i18n.ts               stringhe UI per lingua
  layouts/BaseLayout.astro  <head>, SEO/hreflang, header, footer
  components/site/          Header, Footer, PostCard
  components/svelte/        isole: ThemeToggle, Search, TableOfContents, Counter
  components/pages/         una implementazione per tipo di pagina (prop lang)
  pages/                    wrapper sottili IT (root) ed EN (/en/)
  styles/global.css         Tailwind v4 + tipografia
.github/workflows/
  deploy.yml                build + deploy su GitHub Pages (push su main)
  ci.yml                    astro check + build sulle pull request
```

## Deploy

Il deploy è automatico a ogni push su `main` (workflow `deploy.yml`:
`withastro/action` rileva `bun.lock`, installa Bun + Node 24, compila e
pubblica con `actions/deploy-pages`).

**Prerequisito una tantum:** in *Settings → Pages* del repository il campo
*Build and deployment → Source* deve essere impostato su **GitHub Actions**
(non è configurabile dal codice).

Questo repository è un sito GitHub *user/org* (`<org>.github.io`), quindi il
sito è servito dalla root: in `astro.config.mjs` c'è `site` ma **non** `base`.
Se in futuro aggiungerete un dominio personalizzato, cambiate solo `site` e
configurate il DNS + `public/CNAME`.
