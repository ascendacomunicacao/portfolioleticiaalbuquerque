/**
 * splitChars — envolve cada caractere de um elemento em um <span>,
 * preservando espaços. Retorna o array de spans (na ordem do texto).
 * Implementação própria em vez de depender do SplitText (plugin pago
 * do GSAP) — mantém o esqueleto livre de dependências com licença.
 */
export function splitChars(el) {
  const text = el.textContent;
  el.textContent = "";
  const spans = [];
  for (const ch of text) {
    const span = document.createElement("span");
    span.className = "char";
    span.style.display = "inline-block";
    span.textContent = ch === " " ? "\u00A0" : ch;
    el.appendChild(span);
    spans.push(span);
  }
  return spans;
}

export function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  const spans = words.map((word, i) => {
    const span = document.createElement("span");
    span.className = "word";
    span.style.display = "inline-block";
    span.textContent = word;
    el.appendChild(span);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    return span;
  });
  return spans;
}
