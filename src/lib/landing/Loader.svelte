<script>
  import { onMount, createEventDispatcher } from "svelte";
  import gsap from "gsap";
  import { lenis } from "../motion.js";

  const dispatch = createEventDispatcher();
  let root, bar, count = 0;
  let gone = false;

  // Wait for fonts and the portrait, but never longer than 2.5s.
  function ready() {
    const img = new Image();
    img.src = "/my-image.png";
    const assets = Promise.all([document.fonts?.ready, img.decode?.().catch(() => {})]);
    return Promise.race([assets, new Promise((r) => setTimeout(r, 2500))]);
  }

  onMount(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    setTimeout(() => lenis?.stop(), 0);
    const state = { v: 0 };
    const counter = gsap.to(state, {
      v: 86, duration: 1.1, ease: "power2.out",
      onUpdate: () => { count = Math.round(state.v); gsap.set(bar, { scaleX: state.v / 100 }); },
    });
    let killed = false;
    Promise.all([ready(), new Promise((r) => setTimeout(r, 900))]).then(() => {
      if (killed) return;
      counter.kill();
      gsap.timeline()
        .to(state, {
          v: 100, duration: 0.35, ease: "power1.inOut",
          onUpdate: () => { count = Math.round(state.v); gsap.set(bar, { scaleX: state.v / 100 }); },
        })
        .add(() => { dispatch("done"); html.style.overflow = ""; lenis?.start(); }, "+=0.1")
        .to(root, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "<")
        .add(() => (gone = true));
    });
    return () => { killed = true; html.style.overflow = ""; lenis?.start(); };
  });
</script>

{#if !gone}
  <div class="loader" bind:this={root} aria-hidden="true">
    <img src="/GRD.svg" alt="" width="64" />
    <p class="mono label">Business software, built to run</p>
    <div class="foot">
      <span class="n">{count}</span>
      <span class="mono of">/100</span>
    </div>
    <div class="track"><div class="fill" bind:this={bar}></div></div>
  </div>
{/if}

<style>
  .loader {
    position: fixed; inset: 0; z-index: 200; background: var(--ink); color: var(--paper);
    display: grid; grid-template-rows: auto 1fr auto auto; padding: clamp(20px, 4.5vw, 64px);
    will-change: transform;
  }
  img { width: 64px; height: auto; }
  .label { align-self: end; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 12px; }
  .foot { display: flex; align-items: baseline; gap: 12px; }
  .n { font-family: "Inter", sans-serif; font-weight: 600; font-size: clamp(96px, 16vw, 240px); line-height: 0.85; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
  .of { font-size: 14px; color: var(--faint); }
  .track { margin-top: 28px; height: 2px; background: var(--line); }
  .fill { height: 100%; background: var(--signal); transform-origin: left; transform: scaleX(0); }
</style>
