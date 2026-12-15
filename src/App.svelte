<script>
  import Header from "./lib/landing/Header.svelte";
  import Hero from "./lib/landing/Hero.svelte";
  import Services from "./lib/landing/Services.svelte";
  import Work from "./lib/landing/Work.svelte";
  import About from "./lib/landing/About.svelte";
  import Process from "./lib/landing/Process.svelte";
  import Contact from "./lib/landing/Contact.svelte";
  import XRay from "./lib/landing/XRay.svelte";

  const email = "yacine.grd1@gmail.com";
  const phone = "+213 791 78 64 01";
  let xray = false;
</script>

<div class:xray>
  <Header {email} on:xray={() => (xray = !xray)} />
  <main>
    <Hero />
    <Services />
    <Work />
    <About />
    <Process />
  </main>
  <Contact {email} {phone} />
  {#if xray}<XRay on:close={() => (xray = false)} />{/if}
</div>
