/**
 * Scene — contrato-base para todo módulo de cena.
 *
 * Cada cena (Home, SalaJaponesa, Chapada, ChapadaParte2, AgendasVitrine...)
 * estende esta classe e implementa os mesmos quatro métodos. Isso é o que
 * torna o site modular: adicionar um novo pilar no futuro é criar uma nova
 * pasta em /src/scenes, estender Scene, e registrar a instância no array
 * de sequência em main.js — nada no core precisa mudar.
 */
export class Scene {
  /**
   * @param {Object} opts
   * @param {HTMLElement} opts.root - elemento raiz da cena no DOM
   * @param {import('./ScrollController.js').ScrollController} opts.scroll
   */
  constructor({ root, scroll, assets = {}, ...rest }) {
    this.root = root;
    this.scroll = scroll;
    this.assets = assets; // mapa { chave: url } resolvido pelo AssetLoader
    this.triggers = []; // ScrollTriggers criados por esta cena (para limpeza)
    this.isActive = false;
    Object.assign(this, rest);
  }

  /** Monta DOM interno, aplica estado inicial. Chamado uma vez. */
  init() {}

  /** Cria as timelines/ScrollTriggers. Chamado uma vez, após init(). */
  play() {}

  /**
   * Chamado quando a cena entra/sai da janela de interesse (via
   * ScrollTrigger onEnter/onLeave). Usado para ligar/desligar
   * will-change e pausar trabalho fora de vista.
   */
  setActive(isActive) {
    this.isActive = isActive;
  }

  /** Recalcula em resize/breakpoint change. */
  resize() {}

  /** Mata ScrollTriggers e libera referências. Usado por matchMedia. */
  teardown() {
    this.triggers.forEach((t) => t.kill());
    this.triggers = [];
  }
}
