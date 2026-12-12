<script lang="ts">
  import { onMount } from 'svelte';

  let { words }: { words: readonly string[] } = $props();

  // Start fully shown so the server-rendered HTML already contains a word.
  let index = $state(0);
  let shown = $state(999);
  const text = $derived((words[index] ?? '').slice(0, shown));

  onMount(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (words.length < 2) return;

    let phase: 'delete' | 'type' = 'delete';
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (phase === 'delete') {
        shown = Math.min(shown, (words[index] ?? '').length) - 1;
        if (shown <= 0) {
          shown = 0;
          index = (index + 1) % words.length;
          phase = 'type';
        }
        timer = setTimeout(tick, 32);
      } else {
        shown += 1;
        if (shown >= (words[index] ?? '').length) {
          phase = 'delete';
          timer = setTimeout(tick, 2000);
        } else {
          timer = setTimeout(tick, 65);
        }
      }
    };

    timer = setTimeout(tick, 2000);
    return () => clearTimeout(timer);
  });
</script>

<span class="text-gradient">{text}</span><span
  class="animate-blink ml-0.5 inline-block w-[2px] translate-y-[0.1em] self-center bg-cyan-500 align-baseline dark:bg-cyan-300"
  style="height: 1em;"
  aria-hidden="true"
></span>
