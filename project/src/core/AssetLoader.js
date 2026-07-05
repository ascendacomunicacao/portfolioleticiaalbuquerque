/**
 * AssetLoader — pré-carrega imagens com progresso real (bytes recebidos
 * via ReadableStream), não um timer decorativo. Suporta prioridade: o
 * caminho crítico (Home + Sala Japonesa) resolve primeiro; cenas futuras
 * (Chapada, Agendas) podem ser passadas como "idle" para carregar em
 * segundo plano depois que a experiência já começou.
 *
 * onProgress(ratio) é chamado de 0 a 1 conforme os bytes chegam.
 */
export class AssetLoader {
  constructor({ onProgress } = {}) {
    this.onProgress = onProgress || (() => {});
    this._loaded = new Map(); // url -> objectURL
  }

  async loadCritical(urls) {
    return this._loadWithProgress(urls);
  }

  /** Carrega em segundo plano, sem bloquear nem reportar na barra principal. */
  loadIdle(urls) {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => this._loadWithProgress(urls, { silent: true }));
    } else {
      setTimeout(() => this._loadWithProgress(urls, { silent: true }), 1200);
    }
  }

  url(originalUrl) {
    return this._loaded.get(originalUrl) || originalUrl;
  }

  async _loadWithProgress(urls, { silent = false } = {}) {
    const totals = new Array(urls.length).fill(0);
    const loaded = new Array(urls.length).fill(0);
    let knownTotal = 0;
    let hasContentLength = true;

    const report = () => {
      if (silent) return;
      const sum = loaded.reduce((a, b) => a + b, 0);
      if (hasContentLength && knownTotal > 0) {
        this.onProgress(Math.min(sum / knownTotal, 1));
      }
    };

    await Promise.all(
      urls.map((url, i) =>
        fetch(url)
          .then(async (res) => {
            const len = Number(res.headers.get("content-length"));
            if (!len) hasContentLength = false;
            else {
              totals[i] = len;
              knownTotal = totals.reduce((a, b) => a + b, 0);
            }

            const reader = res.body.getReader();
            const chunks = [];
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              chunks.push(value);
              loaded[i] += value.length;
              report();
            }
            const blob = new Blob(chunks);
            this._loaded.set(url, URL.createObjectURL(blob));
          })
          .catch(() => {
            // rede falhou para esse asset — cai no <img src> original como fallback
          })
      )
    );

    if (!silent) this.onProgress(1);
  }
}
