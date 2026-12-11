<script lang="ts">
  interface Props {
    /** Starting value, mainly to show props flowing from MDX into Svelte. */
    initial?: number;
  }

  let { initial = 0 }: Props = $props();
  let count = $state(initial);
</script>

<div
  class="not-prose flex items-center gap-4 rounded-lg border border-neutral-300 p-4 dark:border-neutral-700"
>
  <p class="text-lg">
    Counter: <strong>{count}</strong>
  </p>
  <button
    type="button"
    onclick={() => count++}
    class="rounded-md border border-neutral-300 px-3 py-1 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-600 dark:hover:bg-neutral-800"
  >
    +1
  </button>
  <button
    type="button"
    onclick={() => count = initial}
    class="rounded-md border border-neutral-300 px-3 py-1 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-600 dark:hover:bg-neutral-800"
  >
    Reset
  </button>
</div>
