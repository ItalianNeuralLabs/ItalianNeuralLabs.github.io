<script lang="ts">
  import { onMount } from 'svelte';

  interface Topic {
    id: string;
    label: string;
    prompt: string;
    answer: string;
  }
  interface Labels {
    title: string;
    idle: string;
    thinking: string;
    tokens: string;
    cta: string;
    disclaimer: string;
    choose: string;
  }

  let { topics, labels, href }: { topics: readonly Topic[]; labels: Labels; href: string } =
    $props();

  let activeId = $state<string | null>(null);
  let question = $state('');
  let output = $state('');
  let phase = $state<'idle' | 'thinking' | 'streaming' | 'done'>('idle');
  let tokenCount = $state(0);
  let tps = $state(0);

  let startTimer: ReturnType<typeof setTimeout> | undefined;
  let streamTimer: ReturnType<typeof setInterval> | undefined;

  function cancel() {
    clearTimeout(startTimer);
    clearInterval(streamTimer);
  }

  function ask(topic: Topic) {
    cancel();
    activeId = topic.id;
    question = topic.prompt;
    output = '';
    tokenCount = 0;
    tps = 0;
    phase = 'thinking';

    const tokens = topic.answer.match(/\S+\s*/g) ?? [topic.answer];

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      output = topic.answer;
      tokenCount = tokens.length;
      phase = 'done';
      return;
    }

    startTimer = setTimeout(() => {
      phase = 'streaming';
      const t0 = performance.now();
      let i = 0;
      streamTimer = setInterval(() => {
        i += 1;
        output = tokens.slice(0, i).join('');
        tokenCount = i;
        tps = i / ((performance.now() - t0) / 1000);
        if (i >= tokens.length) {
          clearInterval(streamTimer);
          phase = 'done';
        }
      }, 45);
    }, 700);
  }

  onMount(() => cancel);
</script>

<div
  class="overflow-hidden rounded-2xl border border-neutral-200 bg-white/70 shadow-xl shadow-cyan-500/5 backdrop-blur dark:border-white/10 dark:bg-white/[0.03]"
>
  <div
    class="flex items-center gap-2 border-b border-neutral-200 px-4 py-3 dark:border-white/10"
  >
    <span class="size-3 rounded-full bg-rose-400/80"></span>
    <span class="size-3 rounded-full bg-amber-400/80"></span>
    <span class="size-3 rounded-full bg-emerald-400/80"></span>
    <span class="ml-3 font-mono text-xs text-neutral-500 dark:text-neutral-400">
      {labels.title}
    </span>
  </div>

  <div
    class="min-h-64 space-y-4 px-5 py-5 font-mono text-sm leading-relaxed"
    aria-live="polite"
    aria-busy={phase === 'thinking' || phase === 'streaming'}
  >
    {#if phase === 'idle'}
      <p class="text-neutral-500 dark:text-neutral-400">
        <span class="text-cyan-600 dark:text-cyan-300">$</span>
        {labels.idle}<span
          class="animate-blink ml-1 inline-block h-4 w-2 translate-y-0.5 bg-cyan-500 dark:bg-cyan-300"
        ></span>
      </p>
    {:else}
      <p class="text-neutral-900 dark:text-neutral-100">
        <span class="text-fuchsia-600 dark:text-fuchsia-300">&gt;</span>
        {question}
      </p>
      {#if phase === 'thinking'}
        <p class="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
          <span class="sr-only">{labels.thinking}</span>
          {#each [0, 1, 2] as d}
            <span
              class="size-1.5 animate-bounce rounded-full bg-cyan-500 dark:bg-cyan-300"
              style="animation-delay: {d * 140}ms"
              aria-hidden="true"
            ></span>
          {/each}
        </p>
      {:else}
        <p class="text-neutral-700 dark:text-neutral-200">
          <span class="text-cyan-600 dark:text-cyan-300">AI</span>
          {output}{#if phase === 'streaming'}<span
              class="animate-blink ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-cyan-500 dark:bg-cyan-300"
              aria-hidden="true"
            ></span>{/if}
        </p>
      {/if}
    {/if}
  </div>

  <div
    class="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-200 px-5 py-2 font-mono text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400"
  >
    <span>{tokenCount} {labels.tokens}{tps > 0 ? ` · ${tps.toFixed(0)} tok/s` : ''}</span>
    {#if phase === 'done'}
      <a
        {href}
        class="ml-auto font-medium text-cyan-700 hover:underline dark:text-cyan-300"
      >
        {labels.cta} →
      </a>
    {/if}
  </div>

  <div class="border-t border-neutral-200 p-4 dark:border-white/10">
    <div class="flex flex-wrap gap-2" role="group" aria-label={labels.choose}>
      {#each topics as t (t.id)}
        <button
          type="button"
          onclick={() => ask(t)}
          aria-pressed={activeId === t.id}
          class={[
            'rounded-full border px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5',
            activeId === t.id
              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:border-cyan-300 dark:text-cyan-200'
              : 'border-neutral-300 text-neutral-700 hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-neutral-300 dark:hover:border-cyan-300 dark:hover:text-cyan-200',
          ]}
        >
          {t.label}
        </button>
      {/each}
    </div>
    <p class="mt-3 text-xs text-neutral-500 dark:text-neutral-500">{labels.disclaimer}</p>
  </div>
</div>
