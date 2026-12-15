// Motion system: GSAP for choreography, Lenis as the only smooth-scroll engine.
// Under prefers-reduced-motion nothing is initialised and every element stays
// in its final, static state.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const reduced =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export let lenis = null;

// Split an element's text into masked words. Screen readers get one unsplit
// copy; the animated words are hidden from them. Only use on plain text
// (line breaks are kept), never on links or rich inline markup.
export function splitWords(el) {
  if (el.dataset.splitDone) return [...el.querySelectorAll(".w-i")];
  const label = el.textContent.replace(/\s+/g, " ").trim();
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  for (const node of [...el.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return visual.append(" ");
        const w = document.createElement("span");
        w.className = "w";
        const inner = document.createElement("span");
        inner.className = "w-i";
        inner.textContent = part;
        w.append(inner);
        visual.append(w);
      });
    } else if (node.nodeName === "BR") {
      visual.append(document.createElement("br"));
    }
  }
  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = label;
  el.replaceChildren(sr, visual);
  el.dataset.splitDone = "1";
  return [...visual.querySelectorAll(".w-i")];
}

const finePointer = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: fine)").matches;

// Svelte action: the element leans toward the pointer, then springs back.
export function magnetic(el, strength = 0.35) {
  if (reduced || !finePointer()) return {};
  const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
  const move = (e) => {
    const r = el.getBoundingClientRect();
    xTo((e.clientX - r.left - r.width / 2) * strength);
    yTo((e.clientY - r.top - r.height / 2) * strength);
  };
  const leave = () => { xTo(0); yTo(0); };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return { destroy() { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); gsap.killTweensOf(el); } };
}

// Svelte action: a ".follow" label inside the element trails the pointer.
export function follow(el) {
  const label = el.querySelector(".follow");
  if (reduced || !finePointer() || !label) return {};
  const xTo = gsap.quickTo(label, "x", { duration: 0.45, ease: "power3.out" });
  const yTo = gsap.quickTo(label, "y", { duration: 0.45, ease: "power3.out" });
  const pos = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const enter = (e) => { const [x, y] = pos(e); gsap.set(label, { x, y }); xTo(x); yTo(y); };
  const move = (e) => { const [x, y] = pos(e); xTo(x); yTo(y); };
  el.addEventListener("pointerenter", enter);
  el.addEventListener("pointermove", move);
  return { destroy() { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); gsap.killTweensOf(label); } };
}

export function initMotion() {
  if (reduced) return () => {};

  ScrollTrigger.config({ ignoreMobileResize: true });
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // In-page links glide with Lenis instead of jumping.
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: id === "#top" ? -200 : -24, duration: 1.4 });
    history.replaceState(null, "", id);
  };
  document.addEventListener("click", onClick);

  const once = (trigger, start = "top 88%") => ({ trigger, start, once: true });
  const scrub = (trigger, start, end, s = true) => ({ trigger, start, end, scrub: s });

  const ctx = gsap.context(() => {
    // Reading progress along the top edge.
    gsap.to(".scroll-progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.4 } });

    // Hero leaves gently: name drifts up and fades, portrait lags behind.
    gsap.to(".hero .text", { yPercent: -14, autoAlpha: 0.15, ease: "none", scrollTrigger: scrub(".hero", "top top", "bottom top") });
    gsap.to(".hero figure", { y: 120, ease: "none", scrollTrigger: scrub(".hero", "top top", "bottom top") });

    // Marquee: drifts on its own, speeds up with scroll velocity and follows the scroll direction.
    gsap.utils.toArray("[data-marquee]").forEach((el) => {
      const track = el.querySelector(".mq-track");
      const loop = gsap.to(track, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
      loop.totalTime(32 * 200); // start deep in the loop so it can also run backwards
      let dir = 1;
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
        onUpdate: (self) => {
          dir = self.direction;
          const boost = Math.min(Math.abs(self.getVelocity()) / 250, 6);
          gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out" }) });
        },
      });
    });

    // Headings: word-by-word rise.
    gsap.utils.toArray("[data-split]:not([data-intro])").forEach((el) => {
      gsap.from(splitWords(el), { yPercent: 115, rotate: 4, duration: 1, ease: "power4.out", stagger: 0.06, scrollTrigger: once(el) });
    });

    // Long statements fill in word by word as you read.
    gsap.utils.toArray("[data-fill]").forEach((el) => {
      gsap.fromTo(splitWords(el), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: scrub(el, "top 82%", "bottom 52%") });
    });

    // Supporting copy and blocks: soft rise.
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", delay: Number(el.dataset.reveal) || 0, scrollTrigger: once(el, "top 90%") });
    });

    // Groups: children follow one another.
    gsap.utils.toArray("[data-stagger]").forEach((el) => {
      gsap.from(el.children, { y: 56, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.1, scrollTrigger: once(el) });
    });

    // Services: the example window tilts up into place.
    gsap.fromTo("#services .window",
      { y: 90, rotateX: 14, scale: 0.92, transformPerspective: 1400, transformOrigin: "50% 100%" },
      { y: 0, rotateX: 0, scale: 1, ease: "none", scrollTrigger: scrub("#services .window", "top bottom", "top 40%", 0.6) });

    // Work: covers wipe open one after another, then the images drift inside their frames.
    gsap.fromTo("#work .cover",
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut", stagger: 0.12, clearProps: "clipPath", scrollTrigger: once("#work .viewport", "top 85%") });
    gsap.from("#work .meta", { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.12, delay: 0.5, scrollTrigger: once("#work .viewport", "top 85%") });
    gsap.utils.toArray("#work .cover img").forEach((img) => {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: scrub("#work", "top bottom", "bottom top") });
    });

    // Process: each connecting line fills as you scroll past its step.
    gsap.utils.toArray("#process li").forEach((li) => {
      const fill = li.querySelector(".lf");
      if (fill) gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: scrub(li, "top 55%", "bottom 55%") });
    });
    gsap.from("#process li", { x: 40, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, scrollTrigger: once("#process ol", "top 80%") });

    // Contact finale: content rises out of the orange as it arrives.
    gsap.fromTo("#contact .inner", { y: 160 }, { y: 0, ease: "none", scrollTrigger: scrub("#contact", "top bottom", "bottom bottom") });
  });

  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  window.addEventListener("load", refresh);

  return () => {
    ctx.revert();
    document.removeEventListener("click", onClick);
    window.removeEventListener("load", refresh);
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
  };
}

// Hero entrance, played when the loader lifts. Nav and CTAs stay clickable.
export function heroIntro() {
  if (reduced) return;
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const words = splitWords(hero.querySelector("h1"));
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.from(words, { yPercent: 115, duration: 1.1, stagger: 0.06 })
    .from(hero.querySelector(".eyebrow"), { autoAlpha: 0, y: 12, duration: 0.7 }, 0.15)
    .fromTo(
      hero.querySelector("figure .frame"),
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut", clearProps: "clipPath" },
      0.2
    )
    .from(hero.querySelector("figure img"), { scale: 1.18, duration: 1.4, clearProps: "transform" }, 0.2)
    .from([hero.querySelector(".lede"), ...hero.querySelectorAll(".ctas > *"), hero.querySelector("figcaption")], { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.07 }, 0.45);
  return tl;
}
