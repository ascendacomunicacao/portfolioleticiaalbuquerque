import { Scene } from "../../core/Scene.js";
import { gsap, ScrollTrigger } from "../../core/ScrollController.js";
import { applyDepthGrading, toggleLayerCompositing } from "../../utils/depthGrading.js";
import { createInfoTrigger } from "../../components/InfoTrigger.js";

const LAYER_FILES = [
  ["fundo", "sala01"],
  ["porta", "sala02"],
  ["tatame", "sala03"],
  ["mulher", "sala04"],
  ["banco", "sala05"],
  ["teto", "sala06"],
  ["biombo_frente", "sala07"],
];

export class SalaJaponesa extends Scene {
  init() {
    const layersHtml = LAYER_FILES.map(
      ([name, key], i) => `
      <div class="sala__layer" data-layer="${name}" style="z-index:${i + 1}">
        <img src="${this.assets[key]}" alt="" />
      </div>`
    ).join("");

    this.root.innerHTML = `
      <div class="sala__window"></div>
      ${layersHtml}
      <div class="sala__caption">
        <span class="eyebrow">Sala Japonesa</span>
        <span class="title">Um convite para potencializar a felicidade</span>
      </div>
    `;

    this.layers = Array.from(this.root.querySelectorAll(".sala__layer"));

    // gatilho de marca Budai — posicionado ao lado da figura (camada "mulher")
    this.budaiTrigger = createInfoTrigger({
      parent: this.root.querySelector('[data-layer="mulher"]'),
      position: { x: 60, y: 66 },
      eyebrow: "Parceria de marca — Budai",
      headline: "Um convite para potencializar a felicidade.",
      logoSrc: this.assets.budaiLogo,
    });
  }

  play() {
    applyDepthGrading(this.layers, {
      parallaxStrength: 140,
      maxBlur: 7,
      scrollTrigger: {
        trigger: this.root,
        start: "top top",
        end: "+=300%",
        scrub: true,
      },
    });

    const st = ScrollTrigger.create({
      trigger: this.root,
      start: "top top",
      end: "+=300%",
      pin: true,
      scrub: true,
      onEnter: () => this.setActive(true),
      onEnterBack: () => this.setActive(true),
      onLeave: () => this.setActive(false),
      onLeaveBack: () => this.setActive(false),
      onUpdate: (self) => {
        // o traço do gatilho Budai se desenha entre 30% e 55% da jornada da Sala
        const drawP = gsapClamp((self.progress - 0.3) / 0.25);
        this.budaiTrigger.setDrawProgress(drawP);
      },
    });
    this.triggers.push(st);

    // legenda da cena aparece e some suavemente no primeiro terço
    const captionEl = this.root.querySelector(".sala__caption");
    const captionTl = gsap
      .timeline()
      .to(captionEl, { opacity: 1, duration: 0.15 })
      .to(captionEl, { opacity: 0, duration: 0.15 }, 0.5);

    const captionST = ScrollTrigger.create({
      trigger: this.root,
      start: "top top",
      end: "+=300%",
      scrub: true,
      animation: captionTl,
    });
    this.triggers.push(captionST);
  }

  setActive(isActive) {
    super.setActive(isActive);
    toggleLayerCompositing(this.layers, isActive);
  }
}

// helper pequeno e local
function gsapClamp(v) {
  return Math.min(Math.max(v, 0), 1);
}
