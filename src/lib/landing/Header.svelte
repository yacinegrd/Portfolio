<script>
  import { createEventDispatcher } from "svelte";
  export let email;
  const dispatch = createEventDispatcher();
  let copied = false;
  let taps = 0;
  let tapTimer;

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
</script>

<header class="wrap">
  <button type="button" class="logo" on:click={tapLogo} aria-label="GRD">GRD</button>
  <nav aria-label="Main">
    <a href="#services">Services</a>
    <a href="#work">Work</a>
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>
  <button type="button" class="email" on:click={copyEmail}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
    <span>{copied ? "Copied to clipboard" : email}</span>
  </button>
</header>

<style>
  header { display: flex; flex-wrap: wrap; gap: 24px; align-items: center; justify-content: space-between; padding-top: 28px; padding-bottom: 28px; }
  .logo { background: none; border: 0; padding: 8px 0; min-height: 44px; cursor: pointer; font-family: var(--display); font-weight: 700; font-size: 22px; letter-spacing: -0.02em; }
  nav { display: flex; gap: 36px; font-size: 15px; font-weight: 500; }
  nav a:hover { color: var(--signal); }
  .email { display: flex; align-items: center; gap: 10px; background: var(--raised); border: 1px solid var(--line); border-radius: 100px; padding: 12px 18px; font-size: 14px; font-weight: 500; cursor: pointer; }
  @media (max-width: 720px) { nav { display: none; } }
</style>
