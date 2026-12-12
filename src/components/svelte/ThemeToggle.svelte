<script lang="ts">
  import { onMount } from 'svelte';

  // The initial class is set by the inline script in BaseLayout (pre-paint);
  // here we just mirror it into reactive state.
  let dark = $state(true);

  onMount(() => {
    dark = document.documentElement.classList.contains('dark');
  });

  function toggle() {
    dark = !dark;
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {}
  }
</script>

<button
  type="button"
  onclick={toggle}
  aria-label="Toggle theme"
  aria-pressed={dark}
  class="group rounded-md border border-neutral-300 p-1.5 text-neutral-600 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-neutral-300 dark:hover:border-cyan-300 dark:hover:text-cyan-200"
>
  <svg
    viewBox="0 0 24 24"
    class="size-4 transition-transform duration-500 group-hover:rotate-45"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {#if dark}
      <circle cx="12" cy="12" r="4"></circle>
      <path
        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
      ></path>
    {:else}
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>
    {/if}
  </svg>
</button>
