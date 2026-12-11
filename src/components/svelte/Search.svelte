<script lang="ts">
  interface SearchPost {
    title: string;
    description: string;
    url: string;
    tags: string[];
    dateLabel: string;
  }

  interface Props {
    posts: SearchPost[];
    placeholder: string;
    emptyText: string;
  }

  let { posts, placeholder, emptyText }: Props = $props();

  let query = $state('');

  const results = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((post) =>
      [post.title, post.description, ...post.tags].join(' ').toLowerCase().includes(q),
    );
  });
</script>

<div>
  <input
    type="search"
    bind:value={query}
    {placeholder}
    aria-label={placeholder}
    class="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-base outline-none focus:border-neutral-500 dark:border-neutral-700 dark:focus:border-neutral-400"
  />
  {#if results.length === 0}
    <p class="py-6 text-neutral-500 dark:text-neutral-400">{emptyText}</p>
  {:else}
    <div>
      {#each results as post (post.url)}
        <article
          class="border-b border-neutral-200 py-6 last:border-b-0 dark:border-neutral-800"
        >
          <p class="text-sm text-neutral-500 dark:text-neutral-400">{post.dateLabel}</p>
          <h3 class="mt-1 text-xl font-semibold tracking-tight">
            <a href={post.url} class="hover:underline">{post.title}</a>
          </h3>
          <p class="mt-2 text-neutral-600 dark:text-neutral-300">{post.description}</p>
        </article>
      {/each}
    </div>
  {/if}
</div>
