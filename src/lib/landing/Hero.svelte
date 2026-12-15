<script>
  import { magnetic } from "../motion.js";
</script>

<section id="top" class="wrap hero">
  <div class="text">
    <p class="eyebrow"><span class="dot"></span>Full-stack developer for business software, based in Algeria</p>
    <h1 data-intro>Yacine<br />Guerandi</h1>
    <div class="row">
      <p class="lede">I build the software businesses run on: SaaS products, ERP systems, and the automation that keeps them running without the busywork.</p>
      <div class="ctas">
        <a class="btn primary" href="#contact" use:magnetic>Discuss your project</a>
        <a class="btn" href="#work" use:magnetic>See the work ↓</a>
      </div>
    </div>
  </div>
  <figure>
    <div class="frame"><img src="/my-image.png" alt="Portrait of Yacine Guerandi" width="612" height="612" fetchpriority="high" /></div>
    <figcaption><span>Yacine</span><span>Master's student, Computer Science</span></figcaption>
  </figure>
</section>

<style>
  .hero { display: flex; flex-wrap: wrap; gap: 48px; align-items: flex-end; padding-top: 56px; padding-bottom: 96px; }
  .text { flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; gap: 40px; }
  .eyebrow { display: flex; align-items: center; gap: 12px; font-size: 15px; color: var(--muted); }
  .dot { width: 8px; height: 8px; border-radius: 8px; background: var(--signal); }
  h1 { font-family: var(--display); font-weight: 600; font-size: clamp(72px, 11vw, 176px); line-height: 0.88; letter-spacing: -0.045em; }
  .row { display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-end; justify-content: space-between; }
  .lede { max-width: 460px; font-size: 20px; line-height: 1.5; color: #d6d3cc; }
  .ctas { display: flex; flex-wrap: wrap; gap: 12px; }
  .btn { border: 1px solid rgba(238, 236, 231, 0.24); border-radius: 100px; padding: 15px 28px; font-weight: 500; font-size: 15px; transition: background 180ms, color 180ms; }
  .btn { display: inline-block; }
  .btn:hover { border-color: var(--paper); }
  .btn.primary { background: var(--paper); color: var(--ink); font-weight: 600; border-color: var(--paper); }
  figure { flex: 1 1 340px; max-width: 420px; will-change: transform; }
  .frame { overflow: hidden; border-radius: 4px; }
  img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; object-position: 50% 30%; border-radius: 4px; height: auto; }
  figcaption { margin-top: 12px; display: flex; justify-content: space-between; font-size: 13px; color: var(--muted); }
</style>
