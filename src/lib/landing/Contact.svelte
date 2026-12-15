<script>
  import { magnetic } from "../motion.js";
  export let email;
  export let phone;
  const year = new Date().getFullYear();
</script>

<section id="contact" aria-labelledby="contact-h">
  <div class="wrap inner">
    <div class="top">
      <h2 id="contact-h" data-split>Let's build what<br />your business runs on.</h2>
      <a class="mail" data-reveal="0.3" use:magnetic href="mailto:{email}">{email} ↗</a>
    </div>
    <div class="foot">
      <div class="links">
        <a href="https://wa.link/1j0s2p" target="_blank" rel="noopener">WhatsApp</a>
        <a href="https://www.linkedin.com/in/yacine-guerandi/" target="_blank" rel="noopener">LinkedIn</a>
        <a href="https://github.com/yacinegrd" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.instagram.com/yacinegrd/" target="_blank" rel="noopener">Instagram</a>
      </div>
      <a href="tel:{phone.replace(/\s/g, '')}">{phone}</a>
      <span>© Guerandi Yacine, {year}</span>
    </div>
  </div>
</section>

<style>
  section { background: var(--signal); color: var(--ink); }
  .inner { padding-top: 120px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 72px; }
  .top { display: flex; flex-direction: column; gap: 32px; }
  h2 { font-family: var(--display); font-weight: 600; font-size: clamp(52px, 8vw, 132px); line-height: 0.92; letter-spacing: -0.045em; }
  .mail { align-self: flex-start; font-family: var(--display); font-weight: 600; font-size: clamp(22px, 3vw, 40px); border-bottom: 3px solid var(--ink); padding-bottom: 6px; }
  .foot { display: flex; flex-wrap: wrap; gap: 32px; justify-content: space-between; align-items: flex-end; border-top: 1px solid rgba(12, 12, 11, 0.3); padding-top: 24px; font-size: 15px; font-weight: 500; }
  .links { display: flex; flex-wrap: wrap; gap: 28px; }
  a:hover { text-decoration: underline; }
  :global(.xray) section#contact { outline-color: var(--ink); }
</style>
