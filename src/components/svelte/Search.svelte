<script lang="ts">
  import { onMount } from 'svelte';

  interface SearchPost {
    title: string;
    description: string;
    url: string;
    tags: { name: string; url: string }[];
    dateLabel: string;
    dateISO: string;
    updatedISO?: string;
    featured: boolean;
  }

  interface Props {
    posts: SearchPost[];
    placeholder: string;
    emptyText: string;
    freshDays: number;
    labels: { new: string; updated: string; featured: string };
  }

  let { posts, placeholder, emptyText, freshDays, labels }: Props = $props();

  let query = $state('');
  // Unknown on the server (static build): badges appear only after mount, so they
  // always reflect the visitor's current date and can't cause a hydration mismatch.
  let now = $state<number | null>(null);
  onMount(() => {
    now = Date.now();
  });

  const DAY = 864e5;
  const within = (iso: string | undefined) => {
    if (!iso || now === null) return false;
    const age = (now - Date.parse(iso)) / DAY;
    return age >= 0 && age < freshDays;
  };
  const isNew = (post: SearchPost) => within(post.dateISO);
  const isUpdated = (post: SearchPost) => !isNew(post) && within(post.updatedISO) && now !== null;

  const results = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((post) =>
      [post.title, post.description, ...post.tags.map((tag) => tag.name)]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  });

  // Feed the cursor position to the card so its glow follows the mouse.
  function track(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }
</script>

{#snippet newBadge()}
  <span
    class="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 px-2 py-0.5 align-middle font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow-[0_0_14px_-3px_rgba(34,211,238,0.8)]"
  >
    <span class="relative flex size-1.5" aria-hidden="true">
      <span class="animate-ping-soft absolute inline-flex size-full rounded-full bg-white opacity-75"></span>
      <span class="relative inline-flex size-1.5 rounded-full bg-white"></span>
    </span>
    {labels.new}
  </span>
{/snippet}

{#snippet updatedBadge()}
  <span
    class="inline-flex items-center rounded-full border border-indigo-400/50 bg-indigo-500/10 px-2 py-0.5 align-middle font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-200"
  >
    {labels.updated}
  </span>
{/snippet}

<div>
  <div class="relative">
    <svg
      class="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-cyan-600 dark:text-cyan-300"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
    <input
      type="search"
      bind:value={query}
      {placeholder}
      aria-label={placeholder}
      class="w-full rounded-2xl border border-neutral-200 bg-white/60 py-3 pl-12 pr-4 text-base outline-none transition duration-300 placeholder:text-neutral-400 focus:border-cyan-400/70 focus:shadow-[0_0_32px_-12px_rgba(34,211,238,0.55)] dark:border-white/10 dark:bg-white/[0.03] dark:focus:border-cyan-300/60"
    />
  </div>

  {#if results.length === 0}
    <p class="py-10 text-center font-mono text-sm text-neutral-500 dark:text-neutral-400">
      <span class="text-cyan-600 dark:text-cyan-300">//</span>
      {emptyText}
    </p>
  {:else}
    <div class="mt-4">
      {#each results as post (post.url)}
        <div
          class="my-4 {post.featured
            ? 'animate-gradient rounded-2xl bg-[linear-gradient(90deg,#22d3ee,#818cf8,#e879f9,#22d3ee)] bg-[length:200%_auto] p-px shadow-[0_0_40px_-18px_rgba(34,211,238,0.6)]'
            : ''}"
        >
          <article
            onpointermove={track}
            class="group spotlight relative rounded-2xl transition duration-300 {post.featured
              ? 'bg-white p-6 sm:p-7 dark:bg-ink-900'
              : 'border border-neutral-200 bg-white/60 p-5 hover:-translate-y-0.5 hover:border-cyan-400/60 hover:shadow-[0_0_32px_-12px_rgba(34,211,238,0.55)] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-cyan-300/50'}"
          >
            {#if post.featured}
              <p class="relative mb-3 flex items-center gap-2 font-mono text-xs text-cyan-700 dark:text-cyan-300">
                <span>//</span>
                <span>{labels.featured}</span>
                {#if isNew(post)}{@render newBadge()}{:else if isUpdated(post)}{@render updatedBadge()}{/if}
              </p>
            {/if}
            <p
              class="relative flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400"
            >
              <time datetime={post.dateISO}>{post.dateLabel}</time>
              {#if !post.featured}
                {#if isNew(post)}{@render newBadge()}{:else if isUpdated(post)}{@render updatedBadge()}{/if}
              {/if}
              {#if post.tags.length > 0}
                <span>
                  {'· '}
                  {#each post.tags as tag (tag.name)}
                    <a
                      href={tag.url}
                      class="relative z-10 mr-1 font-mono text-cyan-700 hover:underline dark:text-cyan-300"
                    >
                      #{tag.name}
                    </a>
                  {/each}
                </span>
              {/if}
            </p>
            <h3
              class="relative mt-1 font-semibold tracking-tight {post.featured
                ? 'text-2xl sm:text-3xl'
                : 'text-xl'}"
            >
              <a href={post.url} class="after:absolute after:inset-0 after:content-['']">
                {post.title}
              </a>
              <span
                class="ml-1 inline-block text-cyan-600 opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100 dark:text-cyan-300"
                aria-hidden="true">→</span
              >
            </h3>
            <p
              class="relative mt-2 text-neutral-600 dark:text-neutral-300 {post.featured
                ? 'text-lg'
                : ''}"
            >
              {post.description}
            </p>
          </article>
        </div>
      {/each}
    </div>
  {/if}
</div>
