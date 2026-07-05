import { Scene } from "../../core/Scene.js";
import { gsap, ScrollTrigger } from "../../core/ScrollController.js";
import { splitChars } from "../../utils/splitText.js";
import { BRAND_EASE } from "../../utils/easings.js";

const PILLARS = ["BRANDING", "SOCIAL MEDIA", "SET & PROP"];

export class Home extends Scene {
  init() {
    this.root.innerHTML = `
      <div class="home__eyebrow eyebrow">Design · Direção de Arte</div>

      <h1 class="home__name">
        <span class="home__name-line">Letícia</span>
        <span class="home__name-line">Albuquerque</span>
      </h1>

      <div class="home__rule"></div>

      <nav class="home__pillars" aria-label="Áreas de atuação">
        ${PILLARS.map(
          (p, i) =>
            `<span class="pillar" data-pillar="${p.toLowerCase()}">${p}</span>${
              i < PILLARS.length - 1 ? '<span class="divider">／</span>' : ""
            }`
        ).join("")}
      </nav>

      <div class="home__scrollcue" aria-hidden="true">
        <span class="line"></span>
        <span class="label">Scroll</span>
      </div>

      <div class="portal-preview">
        <div class="portal-disc">
          <img src="${this.assets.sala01}" alt="" />
          <img src="${this.assets.sala02}" alt="" />
          <img src="${this.assets.sala03}" alt="" />
        </div>
      </div>
    `;

    this.nameLines = this.root.querySelectorAll(".home__name-line");
    this.pillarsEl = this.root.querySelector(".home__pillars");
    this.ruleEl = this.root.querySelector(".home__rule");
    this.eyebrowEl = this.root.querySelector(".home__eyebrow");
    this.cueEl = this.root.querySelector(".home__scrollcue");
    this.portalDisc = this.root.querySelector(".portal-disc");

    // divide cada linha do nome em caracteres para o reveal em máscara
    this.nameChars = Array.from(this.nameLines).flatMap((line) =>
      splitChars(line)
    );

    // divide o pilar "BRANDING" em caracteres para poder mirar a letra "D"
    const brandingPillar = this.pillarsEl.querySelector(
      '[data-pillar="branding"]'
    );
    const brandingChars = splitChars(brandingPillar);
    this.letterD = brandingChars[4]; // B-R-A-N-D → índice 4
    this.letterD.id = "letter-d-branding";

    // estado inicial (pré-entrada)
    gsap.set(this.nameChars, { yPercent: 110 });
    gsap.set([this.eyebrowEl, this.pillarsEl, this.cueEl], { y: 16 });
    gsap.set(this.portalDisc, { width: 0, height: 0, top: "50%", left: "50%" });
  }

  play() {
    this._introTimeline();
    this._scrollTimeline();
  }

  /** Sequência de entrada ao carregar a página. */
  _introTimeline() {
    const tl = gsap.timeline({ delay: 0.3 });

    tl.to(this.eyebrowEl, { opacity: 1, y: 0, duration: 0.8, ease: BRAND_EASE })
      .to(
        this.nameChars,
        {
          yPercent: 0,
          duration: 1.1,
          ease: BRAND_EASE,
          stagger: 0.02,
        },
        "-=0.4"
      )
      .to(this.ruleEl, { width: "100%", duration: 0.9, ease: BRAND_EASE }, "-=0.5")
      .to(
        this.pillarsEl,
        { opacity: 1, y: 0, duration: 0.8, ease: BRAND_EASE },
        "-=0.5"
      )
      .to(this.cueEl, { opacity: 1, y: 0, duration: 0.6, ease: BRAND_EASE }, "-=0.3");
  }

  /**
   * Uma única sequência pinada cobre: 1) encolher/apagar o nome revelando
   * os pilares, 2) expandir o portal a partir da letra "D" de BRANDING
   * até preencher a tela, entregando o scroll para a cena da Sala.
   */
  _scrollTimeline() {
    const rect = this.letterD.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const maxDiagonal =
      Math.hypot(window.innerWidth, window.innerHeight) * 1.15;

    gsap.set(this.portalDisc, { left: originX, top: originY });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: this.root,
        start: "top top",
        end: "+=260%",
        scrub: 0.6,
        pin: true,
        anticipatePin: 1,
        onLeave: () => this.onPortalComplete?.(),
      },
    });
    this.triggers.push(tl.scrollTrigger);

    // fase 1 (0 → 0.4): nome encolhe e some, pilares assumem
    tl.to(
      this.nameLines,
      { scale: 0.42, opacity: 0, yPercent: -20, ease: "none" },
      0
    ).to(this.ruleEl, { opacity: 0, ease: "none" }, 0.2);

    // pilares e cue já estão visíveis desde a entrada; aqui só o cue some
    tl.to(this.cueEl, { opacity: 0, ease: "none" }, 0.15);

    // fase 2 (0.45 → 1): o portal cresce a partir da letra D até cobrir a tela
    tl.to(
      this.pillarsEl,
      { opacity: 0, ease: "none" },
      0.45
    ).to(
      this.portalDisc,
      {
        width: maxDiagonal,
        height: maxDiagonal,
        borderRadius: 0,
        ease: "none",
      },
      0.45
    );
  }

  resize() {
    ScrollTrigger.refresh();
  }
}
