<script>
  import { magnetic, follow } from "../motion.js";
  import data from "../../data/projects.json";
  import { CATEGORIES } from "../../data/categories.js";

  const projects = data.projects.filter((p) => p.published);
  const filters = [
    { id: "all", label: "All", count: projects.length },
    ...CATEGORIES.map((c) => ({ ...c, count: projects.filter((p) => p.category === c.id).length })).filter((c) => c.count > 0),
  ];

  let filter = "all";
  let offset = 0;
  const STEP = 444; // card width + gap

  $: shown = projects.filter((p) => filter === "all" || p.category === filter);
  $: max = Math.max(0, shown.length - 3);
  $: offset = Math.min(offset, max);
  $: progress = shown.length ? Math.min(100, ((offset + 3) / shown.length) * 100) : 0;

  function pick(id) { filter = id; offset = 0; }
</script>

<section id="work" class="section" aria-labelledby="work-h">
  <div class="wrap">
    <div class="section-head">
      <h2 id="work-h" data-split>Selected work</h2>
      <span class="count">{String(shown.length).padStart(2, "0")} projects</span>
    </div>
    <div class="bar" data-reveal="0.15">
      <div class="chips" role="group" aria-label="Filter projects">
        {#each filters as f}
          <button type="button" class:on={filter === f.id} aria-pressed={filter === f.id} on:click={() => pick(f.id)}>{f.label} {f.count}</button>
        {/each}
      </div>
      <div class="nav">
        <button type="button" use:magnetic aria-label="Previous projects" disabled={offset === 0} on:click={() => (offset = Math.max(0, offset - 1))}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
        <button type="button" use:magnetic class="next" aria-label="Next projects" disabled={offset >= max} on:click={() => (offset = Math.min(max, offset + 1))}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
      </div>
    </div>
  </div>
  <div class="wrap viewport">
    <ul style="transform: translateX({-offset * STEP}px)">
      {#each shown as p, i (p.id)}
        <li>
          <a href={p.url} target="_blank" rel="noopener" use:follow>
            <div class="cover" style="background: {p.color}">
              <img src={p.cover} alt="{p.title} cover" loading="lazy" />
              <span class="type">{p.type}</span>
              <span class="follow" aria-hidden="true">View project ↗</span>
            </div>
            <div class="meta"><span class="title">{p.title}</span><span class="n">0{i + 1} ↗</span></div>
          </a>
        </li>
      {/each}
    </ul>
  </div>
  <div class="wrap"><div class="track" aria-hidden="true"><div style="width: {progress}%"></div></div></div>
</section>

<style>
  .count { font-size: 15px; color: var(--muted); }
  .bar { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; margin: -8px 0 32px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chips button { height: 44px; padding: 0 18px; border-radius: 100px; border: 1px solid rgba(238, 236, 231, 0.24); background: transparent; font-size: 14px; font-weight: 500; cursor: pointer; }
  .chips .on { background: var(--paper); color: var(--ink); border-color: var(--paper); }
  .nav { display: flex; gap: 8px; }
  .nav button { width: 48px; height: 48px; border-radius: 48px; background: none; border: 1px solid rgba(238, 236, 231, 0.24); cursor: pointer; display: grid; place-items: center; }
  .nav .next { background: var(--paper); color: var(--ink); border: 0; }
  .nav button:disabled { opacity: 0.35; cursor: default; }
  .viewport { overflow: hidden; }
  ul { display: flex; gap: 24px; transition: transform 600ms var(--ease); }
  li { flex: none; width: min(420px, 82vw); }
  li a { display: flex; flex-direction: column; gap: 18px; }
  .cover { position: relative; height: 480px; border-radius: 14px; overflow: hidden; }
  .cover img { position: absolute; left: 0; top: -8%; width: 100%; height: 116%; object-fit: cover; transition: scale 700ms var(--ease); will-change: transform; }
  li a:hover img { scale: 1.05; }
  .follow { position: absolute; left: 0; top: 0; z-index: 2; padding: 10px 16px; border-radius: 100px; background: var(--paper); color: var(--ink); font-size: 14px; font-weight: 600; white-space: nowrap; pointer-events: none; opacity: 0; scale: 0.6; translate: -50% -50%; transition: opacity 250ms var(--ease), scale 350ms var(--ease); }
  li a:hover .follow { opacity: 1; scale: 1; }
  .follow { display: none; }
  @media (hover: hover) and (pointer: fine) { .follow { display: block; } }
  .meta .title { transition: color 250ms; }
  li a:hover .meta .title { color: var(--signal); }
  .type { z-index: 1; position: absolute; top: 16px; left: 16px; padding: 6px 12px; border-radius: 100px; background: rgba(12, 12, 11, 0.7); font-size: 13px; font-weight: 500; }
  .meta { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; }
  .title { font-family: var(--display); font-weight: 600; font-size: 30px; letter-spacing: -0.02em; }
  .n { font-size: 14px; color: var(--muted); }
  .track { height: 2px; margin-top: 32px; background: rgba(238, 236, 231, 0.12); }
  .track div { height: 2px; background: var(--signal); transition: width 500ms; }
  @media (max-width: 720px) { .viewport { overflow-x: auto; } ul { transform: none !important; } .cover { height: 380px; } }
</style>
