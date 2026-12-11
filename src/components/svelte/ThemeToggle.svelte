<script lang="ts">
  import { onMount } from 'svelte';

  // The initial class is set by the inline script in BaseLayout (pre-paint);
  // here we just mirror it into reactive state.
  let dark = $state(false);

  onMount(() => {
    dark = document.documentElement.classList.contains('dark');
  });

  function toggle() {
    dark = !dark;
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }
</script>

<button
  type="button"
  onclick={toggle}
  aria-label="Toggle theme"
  aria-pressed={dark}
  class="rounded-md border border-neutral-300 px-2 py-1 text-xs font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
>
  {dark ? 'Light' : 'Dark'}
</button>
