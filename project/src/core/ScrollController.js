import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * ScrollController — ponte única entre Lenis (inércia do scroll) e o
 * ScrollTrigger do GSAP. Existe UM ticker rodando o site inteiro; nada
 * mais deve chamar requestAnimationFrame diretamente para animação
 * ligada a scroll — é isso que evita jank de dois loops competindo.
 *
 * Uso:
 *   const scroll = new ScrollController();
 *   scroll.init();
 */
export class ScrollController {
  constructor() {
    this.lenis = null;
    this.mm = gsap.matchMedia();
  }

  init() {
    this.lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3), // cubic-out — sensação "pesada" e premium, não elástica
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });

    // Lenis informa o ScrollTrigger a cada frame de scroll
    this.lenis.on("scroll", ScrollTrigger.update);

    // um único ticker mestre — substitui o RAF interno do Lenis
    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // respeita quem pediu menos movimento
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.lenis.stop();
      document.documentElement.classList.add("reduced-motion");
    }

    return this;
  }

  /** Rola programaticamente (usado por triggers de navegação/portal). */
  scrollTo(target, opts = {}) {
    this.lenis?.scrollTo(target, { duration: 1.4, ...opts });
  }

  refresh() {
    ScrollTrigger.refresh();
  }
}

export { gsap, ScrollTrigger };
