<script>
  import { onMount } from "svelte";
  import Header from "./lib/landing/Header.svelte";
  import Hero from "./lib/landing/Hero.svelte";
  import Services from "./lib/landing/Services.svelte";
  import Work from "./lib/landing/Work.svelte";
  import About from "./lib/landing/About.svelte";
  import Process from "./lib/landing/Process.svelte";
  import Contact from "./lib/landing/Contact.svelte";
  import XRay from "./lib/landing/XRay.svelte";
  import Loader from "./lib/landing/Loader.svelte";
  import Marquee from "./lib/landing/Marquee.svelte";
  import { initMotion, heroIntro, reduced } from "./lib/motion.js";

  const email = "yacine.grd1@gmail.com";
  const phone = "+213 791 78 64 01";
  let xray = false;

  // The loader plays once per visit, never under reduced motion.
  let showLoader = false;
  try { showLoader = !reduced && !sessionStorage.getItem("grd-loaded"); } catch {}

  onMount(() => {
    const cleanup = initMotion();
    if (!showLoader) heroIntro();
    return cleanup;
  });

  function loaded() {
    try { sessionStorage.setItem("grd-loaded", "1"); } catch {}
    heroIntro();
  }
</script>

<div class="scroll-progress" aria-hidden="true"></div>
{#if showLoader}<Loader on:done={loaded} />{/if}
<div class:xray>
  <Header {email} on:xray={() => (xray = !xray)} />
  <main>
    <Hero />
    <Marquee />
    <Services />
    <Work />
    <About />
    <Process />
  </main>
  <Contact {email} {phone} />
  {#if xray}<XRay on:close={() => (xray = false)} />{/if}
</div>

<style>
  .scroll-progress { position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 60; background: var(--signal); transform-origin: left; transform: scaleX(0); pointer-events: none; }
</style>
