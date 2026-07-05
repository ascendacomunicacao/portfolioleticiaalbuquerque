import { gsap, ScrollTrigger } from "../core/ScrollController.js";

/**
 * applyDepthGrading — dado um array de elementos ordenados do fundo para
 * a frente, aplica:
 *   1. gradação óptica estática (blur/contraste/brilho por profundidade,
 *      simulando lente física: fundo mais desfocado e "lavado", frente
 *      nítida e contrastada);
 *   2. paralaxe multiplano (cada camada se move a uma velocidade
 *      diferente conforme o scroll, dando a ilusão de profundidade 3D
 *      sem nenhuma geometria 3D real).
 *
 * Reutilizado por Sala Japonesa, Chapada, Chapada parte 2 e Agendas —
 * a mesma técnica, parametrizada.
 *
 * @param {HTMLElement[]} layers - do fundo (índice 0) para a frente
 * @param {Object} opts
 * @param {number} opts.parallaxStrength - deslocamento máx. (px) da camada mais rasa
 * @param {number} opts.maxBlur - blur (px) aplicado à camada mais funda
 * @param {ScrollTrigger.Vars} opts.scrollTrigger - config de trigger (start/end/pin/scrub)
 */
export function applyDepthGrading(layers, opts = {}) {
  const {
    parallaxStrength = 120,
    maxBlur = 6,
    scrollTrigger = {},
  } = opts;

  const count = layers.length;

  layers.forEach((el, i) => {
    // depth: 0 = mais fundo, 1 = mais raso/frente
    const depth = count > 1 ? i / (count - 1) : 1;

    // gradação óptica estática — fundo desfocado/lavado, frente nítida
    const blur = maxBlur * (1 - depth);
    const contrast = 0.88 + depth * 0.17; // 0.88 (fundo) → 1.05 (frente)
    const brightness = 0.9 + depth * 0.12; // 0.90 (fundo) → 1.02 (frente)
    gsap.set(el, {
      filter: `blur(${blur.toFixed(2)}px) contrast(${contrast.toFixed(
        2
      )}) brightness(${brightness.toFixed(2)})`,
      willChange: "transform, filter",
    });

    // paralaxe: camadas mais rasas (frente) andam mais que o scroll
    const travel = parallaxStrength * (0.25 + depth * 0.9);
    const scale = 1 + (1 - depth) * 0.06; // fundo levemente ampliado (evita revelar borda)

    gsap.set(el, { scale });

    const tween = gsap.fromTo(
      el,
      { yPercent: 0 },
      {
        yPercent: -((travel / 10)), // convertido para % de forma conservadora
        ease: "none",
        scrollTrigger: {
          trigger: scrollTrigger.trigger,
          start: scrollTrigger.start || "top top",
          end: scrollTrigger.end || "bottom top",
          scrub: scrollTrigger.scrub ?? true,
        },
      }
    );

    if (tween.scrollTrigger) layers._triggers = (layers._triggers || []).concat(tween.scrollTrigger);
  });
}

/**
 * Ativa/desativa will-change nas camadas conforme a cena entra/sai da
 * janela de interesse — evita manter dezenas de camadas compostas na
 * GPU o tempo todo (o maior risco de performance nesse tipo de site).
 */
export function toggleLayerCompositing(layers, active) {
  layers.forEach((el) => {
    el.style.willChange = active ? "transform, filter" : "auto";
  });
}
