<script>
  const services = [
    { title: "SaaS applications", url: "app.yourproduct.com/overview", body: "From the first screen to production: accounts and roles, dashboards, billing, and an interface people want to use every day.", tags: ["Product design", "Multi-user access", "Billing", "Admin panels"] },
    { title: "ERP systems", url: "erp.yourcompany.com/stock", body: "Custom ERP builds and modules shaped around how your company really works: stock, sales, purchasing, invoicing and the approvals in between.", tags: ["Custom modules", "Workflows", "Permissions", "Data migration"] },
    { title: "Automation", url: "flows.yourcompany.com/orders", body: "Taking the repetitive work off your team: orders, invoices, stock and reports that run on their own across your ERP and the tools around it.", tags: ["Workflow automation", "ERP integrations", "Data sync", "Scheduled reports"] },
  ];
  let active = 0;
  const bars = [30, 45, 40, 60, 55, 72, 68, 85];
</script>

<section id="services" class="wrap section" aria-labelledby="services-h">
  <div class="section-head">
    <h2 id="services-h">What I build</h2>
    <p>Software that holds up under real operations: many users, real money, data that has to stay right.</p>
  </div>
  <div class="layout">
    <div class="list">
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

    <div class="window" aria-hidden="true">
      <div class="chrome"><i></i><i></i><i></i><span class="mono">{services[active].url}</span><span class="mono ex">example screen</span></div>
      {#if active === 0}
        <div class="saas">
          <div class="side"><span class="on">Overview</span><span>Customers</span><span>Billing</span><span>Team &amp; roles</span><span>Settings</span></div>
          <div class="main">
            <div class="kpis">{#each ["Active accounts", "Monthly revenue", "Open tickets"] as k}<div><span>{k}</span><b></b></div>{/each}</div>
            <div class="chart">{#each bars as h, j}<span style="height:{h}%" class:hot={j > 5}></span>{/each}</div>
          </div>
        </div>
      {:else if active === 1}
        <div class="erp">
          <div class="tabs"><span class="on">Stock</span><span>Sales</span><span>Purchasing</span><span>Invoicing</span><span class="new">New transfer</span></div>
          <div class="grid mono">
            <div class="r h"><span>product</span><span>warehouse</span><span>status</span></div>
            <div class="r"><span>Item A</span><span>Main</span><span class="ok">ok</span></div>
            <div class="r"><span>Item B</span><span>Main</span><span class="warn">below min</span></div>
            <div class="r"><span>Item C</span><span>Depot 2</span><span class="ok">ok</span></div>
            <div class="r"><span>Item D</span><span>Depot 2</span><span>reserved</span></div>
          </div>
          <div class="approve">Approval needed: transfer from Main to Depot 2<b>Approve</b></div>
        </div>
      {:else}
        <div class="flow mono">
          <span class="node hot">when: new web order</span><i></i>
          <span class="node">create sales order in ERP</span><i></i>
          <span class="node">if stock below minimum</span>
          <div class="split"><span class="node">draft purchase order</span><span class="node">notify the buyer</span></div><i></i>
          <span class="node done">done, nobody retyped anything</span>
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

  .window { flex: 999 1 560px; min-width: 0; min-height: 420px; border-radius: 14px; background: #141413; border: 1px solid rgba(238, 236, 231, 0.1); padding: 20px; display: flex; flex-direction: column; gap: 16px; box-shadow: 0 40px 100px rgba(0, 0, 0, 0.5); }
  .chrome { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #8d8a84; }
  .chrome i { width: 10px; height: 10px; border-radius: 10px; background: #2e2e2b; }
  .chrome span:first-of-type { margin-left: 12px; }
  .ex { margin-left: auto; font-size: 11px; color: var(--faint); }
  .saas { display: flex; gap: 16px; flex: 1; }
  .side { width: 140px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--muted); }
  .side span, .tabs span { padding: 10px 12px; border-radius: 6px; }
  .side .on, .tabs .on { background: #1f1f1d; color: var(--paper); }
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
  .kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .kpis div { padding: 16px; border-radius: 8px; background: var(--ink); display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: #8d8a84; }
  .kpis b { height: 22px; width: 60%; border-radius: 4px; background: #2e2e2b; }
  .chart { flex: 1; min-height: 180px; border-radius: 8px; background: var(--ink); padding: 16px; display: flex; align-items: flex-end; gap: 10px; }
  .chart span { flex: 1; background: #2e2e2b; border-radius: 3px; transition: height 400ms var(--ease); }
  .chart .hot { background: var(--signal); }
  .erp { display: flex; flex-direction: column; gap: 12px; flex: 1; }
  .tabs { display: flex; gap: 8px; font-size: 13px; color: #8d8a84; flex-wrap: wrap; }
  .tabs .new { margin-left: auto; background: var(--paper); color: var(--ink); font-weight: 600; }
  .grid { border-radius: 8px; background: var(--ink); font-size: 12px; }
  .r { display: grid; grid-template-columns: 2fr 1fr 1fr; padding: 12px; border-bottom: 1px solid rgba(238, 236, 231, 0.06); }
  .r.h { color: #8d8a84; }
  .ok { color: var(--ok); } .warn { color: #ff8a65; }
  .approve { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 8px; border: 1px dashed rgba(255, 91, 35, 0.5); font-size: 13px; color: #d6d3cc; }
  .approve b { margin-left: auto; padding: 6px 12px; border-radius: 6px; background: var(--signal); color: var(--ink); }
  .flow { flex: 1; display: flex; flex-direction: column; align-items: center; padding: 12px 0; font-size: 13px; }
  .flow > i { width: 1px; height: 26px; background: rgba(238, 236, 231, 0.3); }
  .node { padding: 12px 18px; border-radius: 8px; background: var(--ink); border: 1px solid rgba(238, 236, 231, 0.16); }
  .node.hot { border-color: var(--signal); color: var(--signal); }
  .node.done { background: rgba(158, 226, 184, 0.1); color: var(--ok); border-color: transparent; }
  .split { display: flex; gap: 32px; margin-top: 14px; flex-wrap: wrap; justify-content: center; }
</style>
