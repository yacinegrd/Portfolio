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

export function initMotion() {
  if (reduced) return () => {};

  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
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
    lenis.scrollTo(target, { offset: id === "#top" ? -200 : -24, duration: 1.2 });
    history.replaceState(null, "", id);
  };
  document.addEventListener("click", onClick);

  const ctx = gsap.context(() => {
    // Headings: word-by-word rise.
    gsap.utils.toArray("[data-split]:not([data-intro])").forEach((el) => {
      gsap.from(splitWords(el), {
        yPercent: 115,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Supporting copy and blocks: soft rise.
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: 36,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        delay: Number(el.dataset.reveal) || 0,
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });

    // Groups: children follow one another.
    gsap.utils.toArray("[data-stagger]").forEach((el) => {
      gsap.from(el.children, {
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Media: clip-path wipe from the bottom.
    gsap.utils.toArray("[data-clip]").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power3.inOut",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          clearProps: "clipPath",
        }
      );
    });

    // Contact finale: the orange panel grows into place as it arrives.
    const contact = document.querySelector("#contact");
    if (contact) {
      gsap.fromTo(
        contact,
        { clipPath: "inset(6% 3% 0% 3% round 28px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: contact, start: "top bottom", end: "top 35%", scrub: true },
        }
      );
    }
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
