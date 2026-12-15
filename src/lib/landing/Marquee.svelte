<script>
  // Decorative band between the hero and the services. Its speed and direction
  // follow the scroll (see initMotion in ../motion.js).
  const words = ["SaaS applications", "ERP systems", "Automation", "Dashboards", "Integrations", "Admin panels"];
</script>

<div class="marquee" data-marquee aria-hidden="true">
  <div class="mq-track">
    {#each [0, 1] as _}
      <div class="mq-group">
        {#each words as w, i}<span class="w-item" class:solid={i % 2 === 0}>{w}</span><span class="star">✦</span>{/each}
      </div>
    {/each}
  </div>
</div>

<style>
  .marquee { overflow: hidden; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 26px 0; margin-bottom: 40px; }
  .mq-track { display: flex; width: max-content; will-change: transform; }
  .mq-group { display: flex; align-items: center; gap: 40px; padding-right: 40px; }
  .w-item { font-family: var(--display); font-weight: 600; font-size: clamp(40px, 6vw, 88px); line-height: 1; letter-spacing: -0.035em; white-space: nowrap; color: transparent; -webkit-text-stroke: 1.2px rgba(238, 236, 231, 0.45); }
  .w-item.solid { color: var(--paper); -webkit-text-stroke: 0; }
  .star { font-size: clamp(20px, 2.4vw, 32px); color: var(--signal); }
</style>
