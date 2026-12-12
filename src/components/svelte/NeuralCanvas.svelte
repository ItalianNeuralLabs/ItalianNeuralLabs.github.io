<script lang="ts">
  import { onMount } from 'svelte';

  // Decorative neural network that reacts to the pointer:
  // - nodes near the cursor "fire" and light up their links
  // - a click/tap sends a pulse ring across the network
  // - activation propagates from node to node, like a signal
  interface NetNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    e: number; // energy 0..1
  }
  interface Pulse {
    x: number;
    y: number;
    t: number;
  }

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const ctx = canvas.getContext('2d');
    // Astro wraps islands in <astro-island> (display: contents → 0×0 box, and it
    // never receives events from the hero content). Use the hero section instead.
    const host = canvas.closest<HTMLElement>('[data-neural-host]') ?? canvas.parentElement;
    if (!ctx || !host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const LINK = 140;
    const POINTER_R = 190;

    let w = 0;
    let h = 0;
    let nodes: NetNode[] = [];
    let pulses: Pulse[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let running = false;
    let visible = true;

    function resize() {
      const rect = host!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(22, Math.min(90, Math.round((w * h) / 15000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1.2 + Math.random() * 1.8,
        e: 0,
      }));
      if (reduced.matches) draw();
    }

    function step() {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < POINTER_R) {
            const k = 1 - d / POINTER_R;
            n.x += dx * 0.004 * k;
            n.y += dy * 0.004 * k;
            n.e = Math.max(n.e, k * 0.7);
          }
        }
        n.e *= 0.965;
      }

      const maxR = Math.hypot(w, h);
      pulses = pulses.filter((p) => p.t * 6 < maxR);
      for (const p of pulses) {
        p.t += 1;
        const radius = p.t * 6;
        for (const n of nodes) {
          if (Math.abs(Math.hypot(n.x - p.x, n.y - p.y) - radius) < 18) n.e = 1;
        }
      }
    }

    function draw() {
      const dark = document.documentElement.classList.contains('dark');
      const base = dark ? '103,232,249' : '79,70,229';
      const hot = dark ? '232,121,249' : '192,38,211';
      ctx!.clearRect(0, 0, w, h);

      // Links (and signal propagation between connected nodes).
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]!;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]!;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          const d = Math.sqrt(d2);
          const prox = 1 - d / LINK;
          if (a.e > b.e + 0.15) b.e += (a.e - b.e) * 0.06 * prox;
          else if (b.e > a.e + 0.15) a.e += (b.e - a.e) * 0.06 * prox;
          const e = Math.max(a.e, b.e);
          ctx!.strokeStyle = `rgba(${e > 0.35 ? hot : base},${prox * (0.16 + e * 0.7)})`;
          ctx!.lineWidth = 0.6 + e * 1.2;
          ctx!.beginPath();
          ctx!.moveTo(a.x, a.y);
          ctx!.lineTo(b.x, b.y);
          ctx!.stroke();
        }
      }

      // Links from the cursor to nearby nodes.
      if (pointer.active) {
        for (const n of nodes) {
          const d = Math.hypot(pointer.x - n.x, pointer.y - n.y);
          if (d >= POINTER_R) continue;
          ctx!.strokeStyle = `rgba(${hot},${(1 - d / POINTER_R) * 0.55})`;
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          ctx!.moveTo(pointer.x, pointer.y);
          ctx!.lineTo(n.x, n.y);
          ctx!.stroke();
        }
      }

      // Nodes.
      for (const n of nodes) {
        if (n.e > 0.3) {
          ctx!.fillStyle = `rgba(${hot},${n.e * 0.18})`;
          ctx!.beginPath();
          ctx!.arc(n.x, n.y, n.r * (4 + n.e * 4), 0, Math.PI * 2);
          ctx!.fill();
        }
        ctx!.fillStyle = `rgba(${n.e > 0.35 ? hot : base},${0.5 + n.e * 0.5})`;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r * (1 + n.e * 1.2), 0, Math.PI * 2);
        ctx!.fill();
      }

      // Pulse rings.
      const maxR = Math.hypot(w, h);
      for (const p of pulses) {
        const radius = p.t * 6;
        ctx!.strokeStyle = `rgba(${hot},${Math.max(0, 0.5 * (1 - radius / maxR))})`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    function loop() {
      step();
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduced.matches || !visible) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function toLocal(e: PointerEvent) {
      const rect = host!.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function onMove(e: PointerEvent) {
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = true;
    }
    function onLeave() {
      pointer.active = false;
    }
    function onDown(e: PointerEvent) {
      if (reduced.matches) return;
      // Don't fire pulses when the user is clicking a link, button or text field.
      if ((e.target as Element | null)?.closest('a, button, input, textarea, select')) return;
      const p = toLocal(e);
      pulses.push({ x: p.x, y: p.y, t: 0 });
    }
    function onMotionChange() {
      if (reduced.matches) {
        stop();
        draw();
      } else {
        start();
      }
    }

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) start();
      else stop();
    });
    io.observe(host);

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown);
    reduced.addEventListener('change', onMotionChange);

    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown);
      reduced.removeEventListener('change', onMotionChange);
    };
  });
</script>

<canvas
  bind:this={canvas}
  class="pointer-events-none absolute inset-0 h-full w-full"
  aria-hidden="true"
></canvas>
