import { gsap } from "../core/ScrollController.js";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

/**
 * Curva de assinatura do site: aceleração rápida com um assentamento
 * longo e macio no fim — é o que dá a sensação "pesada", cinematográfica,
 * em vez do bounce/elastic que grita "template de animação". Registrada
 * uma única vez; toda cena importa BRAND_EASE em vez de inventar a
 * própria curva, garantindo consistência de movimento no site inteiro.
 */
export const BRAND_EASE = CustomEase.create(
  "brandEase",
  "M0,0 C0.16,0 0.1,1 1,1"
);

// eases utilitários reexportados para nomear a intenção no código de cada cena
export const EASE_REVEAL = BRAND_EASE; // revelações de texto/imagem
export const EASE_POP = "back.out(1.7)"; // entrada de mockups/objetos (conforme Prompt Mestre)
export const EASE_SOFT = "power2.out"; // micro-interações, hover
