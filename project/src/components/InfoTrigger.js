import { gsap } from "../core/ScrollController.js";
import { BRAND_EASE } from "../utils/easings.js";

/**
 * InfoTrigger — um traço desenhado à mão (SVG, stroke-dashoffset) que se
 * revela conforme o scroll passa por um ponto de interesse na cena, e que
 * ao ser tocado/pairado abre um card de marca minimalista. Genérico o
 * suficiente para ser reaproveitado em qualquer cena futura que precise
 * de um "gatilho de informação" (o Prompt Mestre pede o mesmo padrão
 * para Budai e para Agendas).
 *
 * @param {Object} opts
 * @param {HTMLElement} opts.parent - onde o trigger é inserido
 * @param {{x:number,y:number}} opts.position - posição em % da cena (0-100)
 * @param {string} opts.eyebrow
 * @param {string} opts.headline
 * @param {string} opts.logoSrc
 */
export function createInfoTrigger({
  parent,
  position,
  eyebrow,
  headline,
  logoSrc,
}) {
  const wrap = document.createElement("div");
  wrap.className = "info-trigger";
  wrap.style.left = `${position.x}%`;
  wrap.style.top = `${position.y}%`;
  wrap.innerHTML = `
    <svg class="info-trigger__line" viewBox="0 0 120 60" width="120" height="60" aria-hidden="true">
      <path d="M2,2 C 40,2 30,58 118,58" fill="none" stroke="currentColor" stroke-width="1" />
    </svg>
    <button class="info-trigger__dot" aria-expanded="false" aria-label="${eyebrow}"></button>
    <div class="info-trigger__card" role="region">
      <span class="eyebrow">${eyebrow}</span>
      <img class="info-trigger__logo" src="${logoSrc}" alt="${eyebrow}" />
      <p class="info-trigger__headline">${headline}</p>
    </div>
  `;
  parent.appendChild(wrap);

  const path = wrap.querySelector("path");
  const length = path.getTotalLength();
  gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

  const card = wrap.querySelector(".info-trigger__card");
  gsap.set(card, { autoAlpha: 0, clipPath: "inset(0 100% 0 0)" });

  const dot = wrap.querySelector(".info-trigger__dot");
  let open = false;
  const toggle = () => {
    open = !open;
    dot.setAttribute("aria-expanded", String(open));
    gsap.to(card, {
      autoAlpha: open ? 1 : 0,
      clipPath: open ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
      duration: 0.7,
      ease: BRAND_EASE,
    });
  };
  dot.addEventListener("click", toggle);
  dot.addEventListener("mouseenter", () => !open && toggle());
  wrap.addEventListener("mouseleave", () => open && toggle());

  return {
    el: wrap,
    /** 0..1 — usado pelo ScrollTrigger da cena para desenhar o traço */
    setDrawProgress(p) {
      gsap.set(path, { strokeDashoffset: length * (1 - p) });
    },
  };
}
