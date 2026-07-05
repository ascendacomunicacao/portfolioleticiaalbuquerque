import { ScrollController, gsap } from "./core/ScrollController.js";
import { AssetLoader } from "./core/AssetLoader.js";
import { Home } from "./scenes/home/Home.js";
import { SalaJaponesa } from "./scenes/sala-japonesa/SalaJaponesa.js";

const CRITICAL_ASSETS = {
  sala01: "/assets/sala/01_fundo.webp",
  sala02: "/assets/sala/02_porta.webp",
  sala03: "/assets/sala/03_tatame.webp",
  sala04: "/assets/sala/04_mulher.webp",
  sala05: "/assets/sala/05_banco.webp",
  sala06: "/assets/sala/06_teto.webp",
  sala07: "/assets/sala/07_biombo_frente.webp",
  budaiLogo: "/assets/budai/logo_completa.webp",
};

async function boot() {
  const preloader = document.getElementById("preloader");
  const bar = preloader.querySelector(".bar span");
  const label = preloader.querySelector(".label");

  const loader = new AssetLoader({
    onProgress: (ratio) => {
      gsap.to(bar, { width: `${ratio * 100}%`, duration: 0.2, ease: "none" });
      label.textContent = `${Math.round(ratio * 100)}%`;
    },
  });

  const urls = Object.values(CRITICAL_ASSETS);
  await loader.loadCritical(urls);

  // resolve o mapa { chave: objectURL } depois do carregamento
  const resolvedAssets = Object.fromEntries(
    Object.entries(CRITICAL_ASSETS).map(([key, url]) => [key, loader.url(url)])
  );

  const scroll = new ScrollController().init();

  const homeRoot = document.getElementById("scene-home");
  const salaRoot = document.getElementById("scene-sala");

  const home = new Home({ root: homeRoot, scroll, assets: resolvedAssets });
  const sala = new SalaJaponesa({ root: salaRoot, scroll, assets: resolvedAssets });

  // a expansão do portal (fim da timeline da Home) é o sinal para o
  // ScrollTrigger da Sala recalcular sua posição de início
  home.onPortalComplete = () => scroll.refresh();

  [home, sala].forEach((scene) => scene.init());
  [home, sala].forEach((scene) => scene.play());

  gsap.to(preloader, {
    autoAlpha: 0,
    duration: 0.6,
    delay: 0.15,
    onComplete: () => preloader.remove(),
  });

  scroll.refresh();

  let resizeRAF;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeRAF);
    resizeRAF = requestAnimationFrame(() => {
      home.resize();
      sala.resize();
    });
  });
}

boot();
