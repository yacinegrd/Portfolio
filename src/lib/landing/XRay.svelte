<script>
  import { createEventDispatcher } from "svelte";
  const dispatch = createEventDispatcher();
</script>

<div class="grid" aria-hidden="true">
  <div class="cols">{#each Array(12) as _}<span></span>{/each}</div>
</div>
<div class="toast" role="status">
  <span><strong>X-ray mode.</strong> You found the blueprint: 12 columns, Stara + Inter, built in Svelte.</span>
  <button type="button" on:click={() => dispatch("close")}>Turn off</button>
</div>

<style>
  .grid { position: fixed; inset: 0; pointer-events: none; z-index: 50; display: flex; justify-content: center; }
  .cols { width: 100%; max-width: 1440px; padding: 0 clamp(20px, 4.5vw, 64px); display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 24px; }
  .cols span { background: rgba(255, 91, 35, 0.06); border-left: 1px solid rgba(255, 91, 35, 0.25); border-right: 1px solid rgba(255, 91, 35, 0.25); }
  .toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 60; display: flex; align-items: center; gap: 16px; background: var(--paper); color: var(--ink); border-radius: 100px; padding: 8px 8px 8px 22px; font-size: 14px; font-weight: 500; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45); max-width: calc(100vw - 32px); }
  strong { font-weight: 600; }
  button { background: var(--ink); color: var(--paper); border: 0; border-radius: 100px; height: 40px; padding: 0 16px; font-weight: 600; font-size: 13px; cursor: pointer; white-space: nowrap; }
</style>
