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
  }

  let { headings, title }: Props = $props();

  let activeSlug = $state('');

  onMount(() => {
    const sections = headings
      .map((h) => document.getElementById(h.slug))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) activeSlug = entry.target.id;
        }
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });

  const tocHeadings = $derived(headings.filter((h) => h.depth >= 2));
</script>

{#if tocHeadings.length > 0}
  <nav aria-label={title} class="text-sm">
    <p class="mb-2 font-semibold tracking-tight">{title}</p>
    <ul class="space-y-1">
      {#each tocHeadings as heading (heading.slug)}
        <li style="padding-left: {(heading.depth - 2) * 0.75}rem">
          <a
            href={`#${heading.slug}`}
            class="hover:underline {activeSlug === heading.slug
              ? 'font-semibold text-neutral-950 dark:text-white'
              : 'text-neutral-600 dark:text-neutral-400'}"
          >
            {heading.text}
          </a>
        </li>
      {/each}
    </ul>
  </nav>
{/if}
