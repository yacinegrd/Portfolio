<script>
  import { createEventDispatcher, onMount } from "svelte";
  import { magnetic } from "../motion.js";
  export let email;
  const dispatch = createEventDispatcher();
  let copied = false;
  let taps = 0;
  let tapTimer;
  let scrolled = false;
  let hidden = false;

  function copyEmail() {
    navigator.clipboard?.writeText(email);
    copied = true;
    setTimeout(() => (copied = false), 1600);
  }

  // Easter egg: three quick clicks on the logo toggles X-ray mode.
  function tapLogo() {
    taps += 1;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => (taps = 0), 900);
    if (taps >= 3) {
      taps = 0;
      dispatch("xray");
    }
  }

  // Slides away while reading down, comes back as soon as you scroll up.
  onMount(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      scrolled = y > 40;
      if (Math.abs(y - last) > 6) { hidden = y > last && y > 400; last = y; }
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  });
</script>

<div class="bar" class:scrolled class:hidden on:focusin={() => (hidden = false)}>
  <header class="wrap">
    <button type="button" class="logo" on:click={tapLogo} aria-label="GRD">GRD</button>
    <nav aria-label="Main">
      <a href="#services"><span data-t="Services">Services</span></a>
      <a href="#work"><span data-t="Work">Work</span></a>
      <a href="#about"><span data-t="About">About</span></a>
      <a href="#contact"><span data-t="Contact">Contact</span></a>
    </nav>
    <button type="button" class="email" on:click={copyEmail} use:magnetic={0.2}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
      <span>{copied ? "Copied to clipboard" : email}</span>
    </button>
  </header>
</div>

<style>
  .bar { position: sticky; top: 0; z-index: 50; transition: transform 500ms var(--ease), background 300ms, border-color 300ms; border-bottom: 1px solid transparent; }
  .bar.scrolled { background: rgba(12, 12, 11, 0.78); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom-color: var(--line-soft); }
  .bar.hidden { transform: translateY(-100%); }
  header { display: flex; flex-wrap: wrap; gap: 24px; align-items: center; justify-content: space-between; padding-top: 20px; padding-bottom: 20px; }
  .logo { background: none; border: 0; padding: 8px 0; min-height: 44px; cursor: pointer; font-family: var(--display); font-weight: 700; font-size: 22px; letter-spacing: -0.02em; transition: color 200ms; }
  .logo:hover { color: var(--signal); }
  nav { display: flex; gap: 36px; font-size: 15px; font-weight: 500; }
  /* Rolling label: the word slides up and an orange copy rolls in from below. */
  nav a { display: inline-block; overflow: hidden; height: 1.3em; line-height: 1.3em; }
  nav span { position: relative; display: inline-block; transition: transform 450ms var(--ease); }
  nav span::after { content: attr(data-t); position: absolute; left: 0; top: 100%; color: var(--signal); }
  nav a:hover span, nav a:focus-visible span { transform: translateY(-100%); }
  .email { display: flex; align-items: center; gap: 10px; background: var(--raised); border: 1px solid var(--line); border-radius: 100px; padding: 12px 18px; font-size: 14px; font-weight: 500; cursor: pointer; transition: border-color 200ms, background 200ms; }
  .email:hover { border-color: var(--signal); }
  @media (max-width: 720px) { nav { display: none; } }
</style>
