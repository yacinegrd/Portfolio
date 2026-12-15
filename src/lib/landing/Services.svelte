<script>
  import { onMount, onDestroy } from "svelte";
  import { fly } from "svelte/transition";
  import { flip } from "svelte/animate";

  const services = [
    { title: "SaaS applications", url: "app.yourproduct.com/overview", body: "From the first screen to production: accounts and roles, dashboards, billing, and an interface people want to use every day.", tags: ["Product design", "Multi-user access", "Billing", "Admin panels"] },
    { title: "ERP systems", url: "erp.yourcompany.com/stock", body: "Custom ERP builds and modules shaped around how your company really works: stock, sales, purchasing, invoicing and the approvals in between.", tags: ["Custom modules", "Workflows", "Permissions", "Data migration"] },
    { title: "Automation", url: "flows.yourcompany.com/orders", body: "Taking the repetitive work off your team: orders, invoices, stock and reports that run on their own across your ERP and the tools around it.", tags: ["Workflow automation", "ERP integrations", "Data sync", "Scheduled reports"] },
  ];
  let active = 0;
  let win;
  let inView = false;

  // SaaS: hover a month and it lights up orange; the revenue card follows it.
  const months = [
    { m: "May", v: 30 }, { m: "Jun", v: 45 }, { m: "Jul", v: 40 }, { m: "Aug", v: 60 },
    { m: "Sep", v: 55 }, { m: "Oct", v: 72 }, { m: "Nov", v: 68 }, { m: "Dec", v: 85 },
  ];
  let hover = -1;
  $: focus = hover === -1 ? months.length - 1 : hover;
  $: revenue = (months[focus].v * 412).toLocaleString("en-US");

  // ERP: each tab is a small table; new records drop in at the top.
  const tables = {
    Stock: { url: "stock", cols: ["Product", "Warehouse", "Qty", "Status"], action: "New transfer", seed: [["Steel bolts M8", "Main", "1,240", "ok"], ["Cable 2.5mm", "Main", "84", "low"], ["Pallet wrap", "Depot 2", "310", "ok"], ["Safety gloves", "Depot 2", "56", "reserved"]], make: (n) => [["Copper pipe 22mm", "Paper rolls A4", "Hinges 90°", "LED panels"][n % 4], n % 2 ? "Depot 2" : "Main", String(120 + n * 37), "new"] },
    Sales: { url: "sales", cols: ["Order", "Customer", "Total", "Status"], action: "New order", seed: [["SO-1041", "Atlas Build", "48,200 DA", "ok"], ["SO-1040", "Nour Pharma", "12,900 DA", "pending"], ["SO-1039", "Sahel Foods", "7,450 DA", "ok"], ["SO-1038", "Medina Tex", "31,000 DA", "ok"]], make: (n) => [`SO-${1042 + n}`, ["Riad Motors", "Oasis Print", "Kaba Retail", "Hoggar Tech"][n % 4], `${(9 + n * 7) % 60 + 5},${(n * 3) % 9}00 DA`, "new"] },
    Purchasing: { url: "purchasing", cols: ["PO", "Supplier", "Total", "Status"], action: "New PO", seed: [["PO-0318", "Metal Supply", "96,000 DA", "approved"], ["PO-0317", "PackPro", "14,300 DA", "pending"], ["PO-0316", "ElecDist", "22,750 DA", "approved"], ["PO-0315", "Office Plus", "3,900 DA", "approved"]], make: (n) => [`PO-0${319 + n}`, ["CableCo", "Hydra Parts", "PaperMill", "ToolHouse"][n % 4], `${(14 + n * 11) % 80 + 4},000 DA`, "new"] },
    Invoicing: { url: "invoicing", cols: ["Invoice", "Client", "Amount", "Status"], action: "New invoice", seed: [["INV-2207", "Atlas Build", "48,200 DA", "paid"], ["INV-2206", "Nour Pharma", "12,900 DA", "due"], ["INV-2205", "Sahel Foods", "7,450 DA", "paid"], ["INV-2204", "Medina Tex", "31,000 DA", "overdue"]], make: (n) => [`INV-${2208 + n}`, ["Riad Motors", "Oasis Print", "Kaba Retail", "Hoggar Tech"][n % 4], `${(9 + n * 5) % 50 + 6},500 DA`, "new"] },
  };
  const tabNames = Object.keys(tables);
  let tab = "Stock";
  let rows = [];
  let made = 0;
  let lastAdded = "";
  let uid = 0;
  let addTimer, loopTimer;

  function seed(name) {
    tab = name;
    rows = tables[name].seed.map((cells) => ({ id: ++uid, cells, fresh: false }));
    lastAdded = "";
    clearTimeout(addTimer);
    addTimer = setTimeout(addRecord, 700);
  }

  function addRecord() {
    const cells = tables[tab].make(made++);
    rows = [{ id: ++uid, cells, fresh: true }, ...rows.map((r) => ({ ...r, fresh: false }))].slice(0, 5);
    lastAdded = cells[0];
  }

  function stopErp() { clearTimeout(addTimer); clearInterval(loopTimer); }
  function syncErp(on) {
    stopErp();
    if (!on) return;
    if (!rows.length) seed(tab);
    loopTimer = setInterval(addRecord, 3800);
  }
  $: syncErp(active === 1 && inView);

  let io;
  onMount(() => {
    io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.25 });
    io.observe(win);
  });
  onDestroy(() => { io?.disconnect(); stopErp(); });
</script>

<section id="services" class="wrap section" aria-labelledby="services-h">
  <div class="section-head">
    <h2 id="services-h" data-split>What I build</h2>
    <p data-reveal="0.2">Software that holds up under real operations: many users, real money, data that has to stay right.</p>
  </div>
  <div class="layout">
    <div class="list" data-stagger>
      {#each services as s, i}
        <button type="button" class="svc" class:on={i === active} aria-pressed={i === active} on:click={() => (active = i)} on:mouseenter={() => (active = i)} on:focus={() => (active = i)}>
          <span class="head"><span class="num">0{i + 1}</span><span class="t">{s.title}</span></span>
          {#if i === active}
            <span class="body">
              <span class="desc">{s.body}</span>
              <span class="tags">{#each s.tags as t}<span>{t}</span>{/each}</span>
            </span>
          {/if}
        </button>
      {/each}
    </div>

    <div class="window" class:playing={inView} bind:this={win} role="group" aria-label="Example screen: {services[active].title}">
      <div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span class="mono">{active === 1 ? `erp.yourcompany.com/${tables[tab].url}` : services[active].url}</span><span class="mono ex">example screen</span></div>
      {#if active === 0}
        <div class="saas enter" aria-hidden="true">
          <div class="side"><span class="on">Overview</span><span>Customers</span><span>Billing</span><span>Team &amp; roles</span><span>Settings</span></div>
          <div class="main">
            <div class="kpis">
              <div><span>Active accounts</span><b class="mono">1,284</b></div>
              <div class="live"><span>Revenue · {months[focus].m}</span><b class="mono">{revenue} DA</b></div>
              <div><span>Open tickets</span><b class="mono">17</b></div>
            </div>
            <div class="chart" on:mouseleave={() => (hover = -1)}>
              {#each months as b, j}
                <span class="col" on:mouseenter={() => (hover = j)}>
                  <span class="bar" class:hot={j === focus} style="--h:{b.v}%; --d:{j * 60}ms"><em class="mono">{b.v * 412 > 9999 ? Math.round(b.v * 0.412) + "k" : b.v}</em></span>
                  <small class="mono">{b.m}</small>
                </span>
              {/each}
            </div>
          </div>
        </div>
      {:else if active === 1}
        <div class="erp enter">
          <div class="tabs">
            {#each tabNames as t}
              <button type="button" class:on={t === tab} aria-pressed={t === tab} on:click={() => seed(t)}>{t}</button>
            {/each}
            <button type="button" class="new" on:click={addRecord}>+ {tables[tab].action}</button>
          </div>
          <div class="grid mono">
            <div class="r h">{#each tables[tab].cols as c}<span>{c}</span>{/each}</div>
            {#key tab}
              <div class="rows">
                {#each rows as r (r.id)}
                  <div class="r" class:fresh={r.fresh} in:fly={{ y: -14, duration: 420 }} animate:flip={{ duration: 380 }}>
                    {#each r.cells as c, k}<span class:st={k === 3} data-s={k === 3 ? c : null}>{c}</span>{/each}
                  </div>
                {/each}
              </div>
            {/key}
          </div>
          <div class="approve" aria-hidden="true">
            <span class="pulse"></span>
            {#if lastAdded}Added <b class="mono">{lastAdded}</b>, synced to stock and accounting{:else}Waiting for new records…{/if}
          </div>
        </div>
      {:else}
        <div class="flow mono enter" aria-hidden="true">
          <span class="node hot" style="--t:0">when: new web order</span>
          <i style="--t:1"></i>
          <span class="node" style="--t:2">create sales order in ERP</span>
          <i style="--t:3"></i>
          <span class="node" style="--t:4">if stock below minimum</span>
          <i style="--t:5"></i>
          <div class="split">
            <div class="branch"><i style="--t:6"></i><span class="node" style="--t:7">draft purchase order</span><i style="--t:8"></i></div>
            <div class="branch"><i style="--t:6"></i><span class="node" style="--t:7">notify the buyer</span><i style="--t:8"></i></div>
          </div>
          <i style="--t:9"></i>
          <span class="node done" style="--t:10">done, nobody retyped anything</span>
        </div>
      {/if}
    </div>
  </div>
</section>

<style>
  .layout { display: flex; flex-wrap: wrap; gap: 56px; align-items: stretch; }
  .list { flex: 1 1 440px; display: flex; flex-direction: column; }
  .svc { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; gap: 14px; padding: 28px 0; border-bottom: 1px solid rgba(238, 236, 231, 0.12); }
  .svc:focus-visible { outline: 2px solid var(--signal); outline-offset: 4px; }
  .head { display: flex; align-items: baseline; gap: 20px; }
  .num { font-size: 14px; font-weight: 600; color: var(--faint); }
  .t { font-family: var(--display); font-weight: 600; font-size: clamp(36px, 4vw, 52px); line-height: 1; letter-spacing: -0.03em; color: var(--faint); transition: color 200ms; }
  .svc:hover .t, .on .t { color: var(--paper); }
  .on .num { color: var(--signal); }
  .body { display: flex; flex-direction: column; gap: 14px; padding-left: 38px; }
  .desc { font-size: 17px; line-height: 1.6; color: var(--text-2); max-width: 460px; }
  .tags { display: flex; flex-wrap: wrap; gap: 8px; }
  .tags span { padding: 6px 12px; border-radius: 100px; border: 1px solid rgba(238, 236, 231, 0.16); font-size: 13px; color: #d6d3cc; }

  .window { flex: 999 1 560px; min-width: 0; min-height: 440px; border-radius: 14px; background: #141413; border: 1px solid rgba(238, 236, 231, 0.1); padding: 20px; display: flex; flex-direction: column; gap: 16px; box-shadow: 0 40px 100px rgba(0, 0, 0, 0.5); }
  .enter { animation: enter 500ms var(--ease) both; }
  @keyframes enter { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  .chrome { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #8d8a84; }
  .chrome i { width: 10px; height: 10px; border-radius: 10px; background: #2e2e2b; }
  .chrome span:first-of-type { margin-left: 12px; }
  .ex { margin-left: auto; font-size: 11px; color: var(--faint); }

  /* SaaS */
  .saas { display: flex; gap: 16px; flex: 1; }
  .side { width: 140px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--muted); }
  .side span { padding: 10px 12px; border-radius: 6px; }
  .side .on { background: #1f1f1d; color: var(--paper); }
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
  .kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .kpis div { padding: 14px 16px; border-radius: 8px; background: var(--ink); display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: #8d8a84; min-width: 0; }
  .kpis b { font-size: 18px; font-weight: 500; color: var(--paper); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .kpis .live b { color: var(--signal); }
  .chart { flex: 1; min-height: 200px; border-radius: 8px; background: var(--ink); padding: 16px 16px 10px; display: flex; gap: 10px; }
  .col { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; gap: 8px; cursor: crosshair; }
  .col small { font-size: 10px; color: var(--faint); text-align: center; }
  .bar { position: relative; height: var(--h); background: #2e2e2b; border-radius: 3px; transform-origin: bottom; animation: grow 700ms var(--ease) var(--d) both; transition: background 220ms, box-shadow 220ms; }
  .bar.hot { background: var(--signal); box-shadow: 0 0 24px rgba(255, 91, 35, 0.35); }
  .chart:hover .bar:not(.hot) { background: #262624; }
  .bar em { position: absolute; left: 50%; bottom: calc(100% + 6px); transform: translate(-50%, 4px); font-size: 10px; font-style: normal; color: var(--signal); opacity: 0; transition: opacity 200ms, transform 200ms; white-space: nowrap; }
  .bar.hot em { opacity: 1; transform: translate(-50%, 0); }
  @keyframes grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }

  /* ERP */
  .erp { display: flex; flex-direction: column; gap: 12px; flex: 1; }
  .tabs { display: flex; gap: 6px; font-size: 13px; flex-wrap: wrap; }
  .tabs button { padding: 9px 12px; border-radius: 6px; border: 0; background: none; color: #8d8a84; font: inherit; cursor: pointer; transition: background 180ms, color 180ms; }
  .tabs button:hover { color: var(--paper); }
  .tabs .on { background: #1f1f1d; color: var(--paper); }
  .tabs .new { margin-left: auto; background: var(--paper); color: var(--ink); font-weight: 600; }
  .tabs .new:hover { background: var(--signal); color: var(--ink); }
  .grid { border-radius: 8px; background: var(--ink); font-size: 12px; flex: 1; overflow: hidden; }
  .r { display: grid; grid-template-columns: 1.6fr 1.3fr 1fr 0.9fr; gap: 8px; padding: 11px 12px; border-bottom: 1px solid rgba(238, 236, 231, 0.06); }
  .r span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .r.h { color: #8d8a84; }
  .r.fresh { animation: flash 2.4s var(--ease); }
  @keyframes flash { 0%, 30% { background: rgba(255, 91, 35, 0.16); box-shadow: inset 2px 0 0 var(--signal); } 100% { background: transparent; box-shadow: inset 2px 0 0 transparent; } }
  .st { color: var(--muted); }
  .st[data-s="ok"], .st[data-s="paid"], .st[data-s="approved"] { color: var(--ok); }
  .st[data-s="low"], .st[data-s="overdue"] { color: #ff8a65; }
  .st[data-s="new"] { color: var(--signal); }
  .approve { display: flex; align-items: center; gap: 10px; padding: 14px; border-radius: 8px; border: 1px dashed rgba(255, 91, 35, 0.5); font-size: 13px; color: #d6d3cc; }
  .approve b { font-weight: 500; color: var(--paper); }
  .pulse { width: 8px; height: 8px; border-radius: 8px; background: var(--signal); flex: none; }
  .playing .pulse { animation: pulse 1.6s ease-in-out infinite; }
  @keyframes pulse { 50% { box-shadow: 0 0 0 6px rgba(255, 91, 35, 0); opacity: 0.5; } 0%, 100% { box-shadow: 0 0 0 0 rgba(255, 91, 35, 0.5); } }

  /* Automation: a light runs down the lines, each node glows as it passes. */
  .flow { --cycle: 5.5s; --step: calc(var(--cycle) / 12); flex: 1; display: flex; flex-direction: column; align-items: center; padding: 8px 0; font-size: 13px; }
  .flow i { position: relative; display: block; width: 1px; height: 26px; background: rgba(238, 236, 231, 0.22); overflow: visible; }
  .flow i::after { content: ""; position: absolute; left: -2px; top: 0; width: 5px; height: 12px; border-radius: 4px; background: linear-gradient(to bottom, transparent, var(--signal)); box-shadow: 0 0 10px 1px rgba(255, 91, 35, 0.8); opacity: 0; }
  .playing .flow i::after { animation: travel var(--cycle) linear infinite; animation-delay: calc(var(--t) * var(--step)); }
  @keyframes travel { 0% { opacity: 0; transform: translateY(-12px); } 2% { opacity: 1; } 8% { opacity: 1; transform: translateY(26px); } 9%, 100% { opacity: 0; transform: translateY(26px); } }
  .node { padding: 12px 18px; border-radius: 8px; background: var(--ink); border: 1px solid rgba(238, 236, 231, 0.16); transition: border-color 200ms; }
  .playing .node:not(.hot) { animation: glow var(--cycle) ease-out infinite; animation-delay: calc(var(--t) * var(--step)); }
  @keyframes glow { 0% { border-color: var(--signal); box-shadow: 0 0 0 1px rgba(255, 91, 35, 0.5), 0 0 24px rgba(255, 91, 35, 0.35); } 14%, 100% { border-color: rgba(238, 236, 231, 0.16); box-shadow: none; } }
  .node.hot { border-color: var(--signal); color: var(--signal); }
  .node.done { background: rgba(158, 226, 184, 0.1); color: var(--ok); border-color: transparent; }
  .playing .node.done { animation-name: glowok; }
  @keyframes glowok { 0% { box-shadow: 0 0 0 1px rgba(158, 226, 184, 0.6), 0 0 24px rgba(158, 226, 184, 0.3); } 14%, 100% { box-shadow: none; } }
  .split { position: relative; display: flex; gap: 32px; justify-content: center; width: 100%; }
  .split::before, .split::after { content: ""; position: absolute; left: 25%; right: 25%; height: 1px; background: rgba(238, 236, 231, 0.22); }
  .split::before { top: 0; } .split::after { bottom: 0; }
  .branch { flex: 1; display: flex; flex-direction: column; align-items: center; }

  @media (prefers-reduced-motion: reduce) {
    .flow i::after, .playing .node, .playing .pulse, .bar, .enter { animation: none !important; }
  }
  @media (max-width: 600px) {
    .side { display: none; }
    .kpis { grid-template-columns: 1fr 1fr; } .kpis div:last-child { display: none; }
    .r { grid-template-columns: 1.4fr 1.2fr 1fr; } .r span:nth-child(3) { display: none; }
    .split { gap: 12px; } .node { padding: 10px 12px; text-align: center; }
  }
</style>
