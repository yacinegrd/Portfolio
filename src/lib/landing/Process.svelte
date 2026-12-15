<script>
  import { onMount } from "svelte";

  const steps = [
    { title: "Map the workflow", short: "How work really moves today, and where time gets lost.", body: "We sit with the people who do the work and trace it end to end: who does what, where the data lives, which steps get retyped by hand.", gets: ["Process map", "Scope and priorities", "Plan and estimate"], yours: "Two or three working sessions with your team." },
    { title: "Model the data", short: "The data model, roles and screens, before any features.", body: "I design the data model, roles and key screens first, so the system fits how the business works instead of the other way round.", gets: ["Data model", "Roles and permissions", "Clickable screens"], yours: "Review the screens and approve the model." },
    { title: "Build & automate", short: "Short rounds you can try, then the automations.", body: "I build in short rounds you can try as we go, connect the ERP and the tools around it, and automate the repetitive steps.", gets: ["A working release each round", "ERP and tool connections", "Automated workflows"], yours: "Try each release and tell me what feels off." },
    { title: "Ship & support", short: "Launch on real data, train the team, keep improving.", body: "We move your real data over, launch, and train the team. I stay on to fix, tune and add what the business needs next.", gets: ["Data migration", "Team training", "Ongoing support"], yours: "Pick a launch date and gather the team for training." },
  ];

  let active = 0;
  let items = [];
  let pinned = false; // once a visitor clicks a step, scrolling no longer moves it

  // The current step follows the scroll: the last step whose dot passed the middle of the screen.
  onMount(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => {
      if (pinned) return;
      const mid = innerHeight * 0.55;
      let next = 0;
      items.forEach((el, i) => { if (el && el.getBoundingClientRect().top < mid) next = i; });
      active = next;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => removeEventListener("scroll", onScroll);
  });

  function pick(i) { pinned = true; active = i; }
</script>

<section id="process" class="wrap section" aria-labelledby="process-h">
  <div class="layout">
    <div class="intro">
      <span class="kicker">Process</span>
      <h2 id="process-h" data-split>How a project runs</h2>
      <p>Four steps, the same every time. You always know where we are and what you'll get next.</p>
      <div class="counter" aria-hidden="true">{#key active}<span class="big roll">0{active + 1}</span>{/key}<span class="of">/04</span></div>
      <div class="meter" aria-hidden="true"><div style="width: {((active + 1) / 4) * 100}%"></div></div>
    </div>
    <ol>
      {#each steps as s, i}
        <li bind:this={items[i]} aria-current={i === active ? "step" : undefined}>
          {#if i < steps.length - 1}<span class="line" class:done={i < active}><span class="lf"></span></span>{/if}
          <span class="dot" class:done={i < active} class:now={i === active} aria-hidden="true">0{i + 1}</span>
          <div class="content">
            <button type="button" on:click={() => pick(i)}>
              <span class="title" class:now={i === active} class:past={i < active}>{s.title}</span>
              <span class="state">{i < active ? "Done" : i === active ? "Now" : ""}</span>
            </button>
              <div class="card" class:now={i === active}>
                <p class="body">{s.body}</p>
                <div class="gets">{#each s.gets as g}<span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF5B23" stroke-width="2.4" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>{g}</span>{/each}</div>
                <p class="yours"><b>Your part:</b> {s.yours}</p>
              </div>
          </div>
        </li>
      {/each}
    </ol>
  </div>
</section>

<style>
  .layout { display: flex; flex-wrap: wrap; gap: 64px; align-items: flex-start; border-top: 1px solid var(--line); padding-top: 24px; }
  .intro { flex: 1 1 380px; position: sticky; top: 40px; display: flex; flex-direction: column; gap: 28px; }
  .kicker { font-size: 14px; font-weight: 500; color: var(--muted); }
  h2 { font-family: var(--display); font-weight: 600; font-size: clamp(44px, 5vw, 64px); line-height: 0.95; letter-spacing: -0.035em; }
  .intro p { max-width: 380px; font-size: 17px; line-height: 1.6; color: var(--text-2); }
  .counter { display: flex; align-items: baseline; gap: 12px; margin-top: 24px; }
  .big { font-weight: 600; font-size: clamp(120px, 14vw, 200px); line-height: 0.8; letter-spacing: -0.07em; color: transparent; -webkit-text-stroke: 1.5px var(--signal); }
  .of { font-family: "Inter", sans-serif; font-weight: 600; font-size: 32px; color: var(--faint); }
  .meter { max-width: 380px; height: 2px; background: rgba(238, 236, 231, 0.12); }
  .meter div { height: 2px; background: var(--signal); transition: width 500ms var(--ease); }
  ol { flex: 999 1 620px; min-width: 0; }
  li { position: relative; display: flex; gap: 32px; padding-bottom: 48px; }
  .line { position: absolute; left: 27px; top: 60px; bottom: 4px; width: 2px; background: rgba(238, 236, 231, 0.14); overflow: hidden; }
  .lf { position: absolute; inset: 0; background: var(--signal); transform-origin: top; transform: scaleY(0); }
  @media (prefers-reduced-motion: reduce) { .line.done .lf { transform: none; } }
  .dot { flex: none; width: 56px; height: 56px; border-radius: 56px; display: grid; place-items: center; font-size: 15px; font-weight: 600; color: #8d8a84; border: 2px solid rgba(238, 236, 231, 0.2); background: var(--ink); transition: all 300ms; }
  .dot.now { color: var(--signal); border-color: var(--signal); box-shadow: 0 0 0 6px rgba(255, 91, 35, 0.14); }
  .dot.done { background: var(--signal); border-color: var(--signal); color: var(--ink); }
  .content { flex: 1; min-width: 0; padding-top: 6px; display: flex; flex-direction: column; gap: 16px; }
  .content button { all: unset; cursor: pointer; display: flex; justify-content: space-between; align-items: baseline; gap: 16px; }
  .content button:focus-visible { outline: 2px solid var(--signal); outline-offset: 6px; border-radius: 8px; }
  .title { font-family: var(--display); font-weight: 600; font-size: clamp(28px, 3vw, 40px); line-height: 1.05; letter-spacing: -0.025em; color: var(--faint); transition: color 200ms; }
  .title.past { color: var(--muted); }
  .title.now, .content button:hover .title { color: var(--paper); }
  .state { font-size: 14px; color: var(--muted); white-space: nowrap; }
  .card { display: flex; flex-direction: column; gap: 20px; padding: 24px; background: #141413; border: 1px solid rgba(238, 236, 231, 0.1); border-radius: 10px; opacity: 0.4; transform: scale(0.98); transform-origin: left top; transition: opacity 500ms var(--ease), transform 500ms var(--ease), border-color 500ms; }
  .card.now { opacity: 1; transform: none; border-color: rgba(255, 91, 35, 0.35); }
  .body { font-size: 17px; line-height: 1.6; color: #d6d3cc; }
  .gets { display: flex; flex-wrap: wrap; gap: 8px; }
  .gets span { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 100px; border: 1px solid rgba(238, 236, 231, 0.16); font-size: 14px; }
  .yours { font-size: 14px; line-height: 1.6; color: var(--muted); }
  .yours b { color: var(--paper); font-weight: 500; }
  .short { font-size: 15px; line-height: 1.6; color: #8d8a84; }
  @media (max-width: 900px) { .intro { position: static; } .counter { display: none; } }
  .roll { display: inline-block; animation: roll 500ms var(--ease); }
  @keyframes roll { from { transform: translateY(30%); opacity: 0; } to { transform: none; opacity: 1; } }
</style>
