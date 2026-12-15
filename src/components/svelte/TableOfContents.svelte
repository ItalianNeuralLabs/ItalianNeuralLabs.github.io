<script lang="ts">
  import { onMount } from 'svelte';

  interface Heading {
    depth: number;
    text: string;
    slug: string;
  }

  interface Props {
    headings: Heading[];
    title: string;
    /** Hide the "// title" label (when a wrapper such as <summary> already shows it). */
    showTitle?: boolean;
  }

  let { headings, title, showTitle = true }: Props = $props();

  const tocHeadings = $derived(headings.filter((h) => h.depth >= 2));

  let activeIndex = $state(0);
  // Overall reading progress, 0..1.
  let progress = $state(0);
  // Y positions (px, relative to the list) of the glowing dot and the filled rail.
  let dotY = $state(0);
  let fillY = $state(0);
  let ready = $state(false);

  let listEl: HTMLElement | undefined = $state();
  let itemEls: HTMLElement[] = $state([]);

  const percent = $derived(Math.round(progress * 100));

  onMount(() => {
    let raf = 0;
    let lastScrolledIdx = -1;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Long tables of contents scroll inside their container (sidebar / mobile
    // panel). Keep the active entry in view there, centered when it leaves.
    const revealActive = (idx: number) => {
      if (idx === lastScrolledIdx) return;
      lastScrolledIdx = idx;
      const scroller = listEl?.closest<HTMLElement>('[data-toc-scroll]');
      const item = itemEls[idx];
      if (!scroller || !item) return;
      if (scroller.scrollHeight <= scroller.clientHeight) return;
      const s = scroller.getBoundingClientRect();
      const r = item.getBoundingClientRect();
      const margin = 32;
      if (r.top >= s.top + margin && r.bottom <= s.bottom - margin) return;
      scroller.scrollTo({
        top: scroller.scrollTop + (r.top - s.top) - s.height / 2 + r.height / 2,
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
      });
    };

    const update = () => {
      raf = 0;
      if (!listEl) return;
      const targets = tocHeadings.map((h) => document.getElementById(h.slug));
      const centers = itemEls.map((el) => (el ? el.offsetTop + el.offsetHeight / 2 : 0));
      if (targets.length === 0 || centers.every((c) => c === 0)) return;

      // Absolute document tops of each heading.
      const tops = targets.map((el) =>
        el ? el.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY,
      );
      const article = document.querySelector<HTMLElement>('[data-article]');
      const endTop = article
        ? article.getBoundingClientRect().bottom + window.scrollY
        : document.documentElement.scrollHeight;

      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const atBottom = maxScroll > 0 && scrollY >= maxScroll - 4;

      // A heading becomes "current" once it crosses ~30% of the viewport height.
      // At the very bottom of the page the last section always wins, even if its
      // heading never reaches the probe line.
      const probe = scrollY + window.innerHeight * 0.3;
      let idx = 0;
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= probe) idx = i;
      }
      if (atBottom) idx = tops.length - 1;

      const start = tops[idx];
      const next = idx + 1 < tops.length ? tops[idx + 1] : endTop;
      const span = Math.max(1, next - start);
      let f = probe < start ? 0 : Math.min(1, Math.max(0, (probe - start) / span));
      if (atBottom) f = 1;
      const nextCenter = idx + 1 < centers.length ? centers[idx + 1] : centers[idx];

      activeIndex = idx;
      revealActive(idx);
      dotY = centers[idx];
      // The rail fills continuously from the active item toward the next one.
      fillY = centers[idx] + (nextCenter - centers[idx]) * f;

      // Reading progress of the article itself: 0% when its top reaches the top of
      // the viewport, 100% when its bottom reaches the bottom of the viewport.
      if (article) {
        const artTop = article.getBoundingClientRect().top + scrollY;
        const range = endTop - artTop - window.innerHeight;
        progress = range > 0 ? Math.min(1, Math.max(0, (scrollY - artTop) / range)) : atBottom ? 1 : 0;
      } else {
        progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Wait a frame so layout (fonts, images, KaTeX) is settled before measuring.
    requestAnimationFrame(() => {
      update();
      ready = true;
    });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  });
</script>

{#if tocHeadings.length > 0}
  <nav aria-label={title} class="toc text-sm">
    <div class="mb-4 flex items-center justify-between gap-2">
      <p
        class="font-mono text-xs uppercase tracking-wider text-cyan-700 dark:text-cyan-300"
        class:sr-only={!showTitle}
      >
        <span aria-hidden="true">//</span>{' '}{title}
      </p>
      <span
        class="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] tabular-nums text-cyan-700 dark:text-cyan-200"
        aria-hidden="true"
      >
        {percent}%
      </span>
    </div>

    <div class="relative" bind:this={listEl}>
      <!-- Rail: faint track, glowing fill and a pulsing dot that follows the reader. -->
      <span
        class="pointer-events-none absolute bottom-0 left-0 top-0 w-px bg-neutral-200 dark:bg-white/10"
        aria-hidden="true"
      ></span>
      <span
        class="pointer-events-none absolute left-0 top-0 w-0.5 -translate-x-[0.5px] rounded-full bg-gradient-to-b from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
        style="height: {fillY}px; transition: height 0.15s ease-out;"
        aria-hidden="true"
      ></span>
      <span
        class="pointer-events-none absolute left-0 top-0 -ml-[5px] -mt-[5px] size-[11px]"
        style="transform: translateY({dotY}px); transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1); opacity: {ready
          ? 1
          : 0};"
        aria-hidden="true"
      >
        <span
          class="animate-ping-soft absolute inline-flex size-full rounded-full bg-cyan-400/70"
        ></span>
        <span
          class="relative inline-flex size-full rounded-full bg-cyan-400 shadow-[0_0_12px_3px_rgba(34,211,238,0.8)]"
        ></span>
      </span>

      <ul class="space-y-0.5">
        {#each tocHeadings as heading, i (heading.slug)}
          {@const active = activeIndex === i}
          {@const passed = i < activeIndex}
          <li
            bind:this={itemEls[i]}
            class="toc-item"
            style="padding-left: {(heading.depth - 2) * 0.75}rem; animation-delay: {i * 70}ms"
          >
            <a
              href={`#${heading.slug}`}
              aria-current={active ? 'location' : undefined}
              class="group flex items-baseline gap-2 py-1 pl-4 transition-all duration-300 {active
                ? 'translate-x-1 font-semibold'
                : 'hover:translate-x-1'}"
            >
              <span
                class="font-mono text-[10px] tabular-nums transition-colors duration-300 {active
                  ? 'text-cyan-600 dark:text-cyan-300'
                  : passed
                    ? 'text-neutral-400 dark:text-neutral-500'
                    : 'text-neutral-400 group-hover:text-cyan-600 dark:text-neutral-600 dark:group-hover:text-cyan-300'}"
                aria-hidden="true">{String(i + 1).padStart(2, '0')}</span
              >
              <span
                class="transition-colors duration-300 {active
                  ? 'text-gradient'
                  : passed
                    ? 'text-neutral-500 dark:text-neutral-500'
                    : 'text-neutral-600 group-hover:text-neutral-950 dark:text-neutral-400 dark:group-hover:text-white'}"
              >
                {heading.text}
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </div>
  </nav>
{/if}

<style>
  /* Items slide in one after the other when the TOC mounts. */
  .toc-item {
    animation: toc-in 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  @keyframes toc-in {
    from {
      opacity: 0;
      transform: translateX(-12px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .toc-item {
      animation: none;
    }
  }
</style>
