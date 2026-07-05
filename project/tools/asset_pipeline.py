#!/usr/bin/env python3
"""
Asset Pipeline — Etapa 0
-------------------------
Normaliza as camadas de origem (atualmente JPEGs opacos com fundo branco
chapado, renomeados .png) em WebP com canal alfa real, pronto para o
motor de paralaxe multiplane.

Lógica:
1. Se o arquivo de origem já tiver canal alfa de verdade (RGBA com
   variação real de alfa), o passo de chroma-key é pulado — a etapa
   vira apenas upscale + reencode. Isso torna o pipeline seguro para
   rodar de novo no dia em que os arquivos chegarem com transparência
   real do Canva.
2. Caso contrário (o caso atual): chroma-key por distância de branco,
   ponderado pela saturação (para não vazar em áreas de cor saturada
   tipo o azul da arara), com decontaminação de cor nas bordas
   translúcidas e feather (blur) na máscara para evitar serrilhado.
3. Upscale Lanczos até a largura alvo.
4. Export em WebP.
"""

import sys
from pathlib import Path
import numpy as np
from PIL import Image

SRC_DIR = Path("/home/claude/project/assets_source")
OUT_DIR = Path("/home/claude/project/assets_processed")

TARGET_WIDTH = 2200          # largura alvo para hero desktop
WHITE_LOW = 222              # abaixo disso: sempre opaco
WHITE_HIGH = 248             # acima disso: sempre transparente
SAT_CUTOFF = 0.16            # acima disso: sempre opaco (protege cor saturada)
FEATHER_PX = 1.4             # blur da máscara para anti-aliasing


def has_real_alpha(im: Image.Image) -> bool:
    if im.mode != "RGBA":
        return False
    alpha = np.asarray(im.getchannel("A"), dtype=np.uint8)
    lo, hi = alpha.min(), alpha.max()
    # Se variar de verdade (não é 0 ou 255 uniforme), é alfa real.
    return not (lo == hi) and not (lo > 250)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / max(edge1 - edge0, 1e-6), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def chroma_key_white(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """rgb: float32 HxWx3 em [0,255]. Retorna (rgb_decontaminado, alpha)."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    maxc = np.max(rgb, axis=-1)
    minc = np.min(rgb, axis=-1)
    sat = np.where(maxc > 0, (maxc - minc) / np.maximum(maxc, 1e-6), 0.0)
    whiteness = minc  # 0..255

    bg_score = smoothstep(WHITE_LOW, WHITE_HIGH, whiteness)
    # zera o "fundo" onde a saturação é alta (protege cor saturada real)
    protect = smoothstep(SAT_CUTOFF, SAT_CUTOFF * 1.6, sat)  # 0=protegido,1=livre
    bg_score = bg_score * (1.0 - protect) + bg_score * protect * 0.0
    alpha = 1.0 - bg_score
    alpha = np.clip(alpha, 0.0, 1.0)

    # feather (blur leve na máscara para tirar serrilhado)
    from scipy.ndimage import gaussian_filter
    alpha = gaussian_filter(alpha, sigma=FEATHER_PX)
    alpha = np.clip(alpha, 0.0, 1.0)

    # decontaminação de cor: remove a "sangria" branca nos pixels translúcidos
    a_safe = np.clip(alpha, 0.06, 1.0)[..., None]
    white = np.array([255.0, 255.0, 255.0])
    fg = (rgb - (1 - a_safe) * white) / a_safe
    fg = np.clip(fg, 0, 255)

    return fg.astype(np.uint8), (alpha * 255).astype(np.uint8)


def process(path: Path, out_path: Path, target_width: int = TARGET_WIDTH):
    im = Image.open(path)

    if has_real_alpha(im):
        im = im.convert("RGBA")
        mode = "passthrough (alfa real detectado)"
    else:
        rgb = np.asarray(im.convert("RGB"), dtype=np.float32)
        fg, alpha = chroma_key_white(rgb)
        im = Image.fromarray(np.dstack([fg, alpha]), mode="RGBA")
        mode = "chroma-key (fundo branco removido)"

    # upscale Lanczos mantendo proporção
    if im.width < target_width:
        ratio = target_width / im.width
        new_size = (target_width, round(im.height * ratio))
        im = im.resize(new_size, Image.LANCZOS)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    im.save(out_path, "WEBP", lossless=False, quality=92, method=6)

    src_kb = path.stat().st_size / 1024
    out_kb = out_path.stat().st_size / 1024
    print(f"[{mode:32s}] {path.name:32s} -> {out_path.name:28s} "
          f"{im.width}x{im.height}  {src_kb:6.0f}KB -> {out_kb:6.0f}KB")


JOBS = [
    ("01_sala_fundo.png", "sala/01_fundo.webp"),
    ("02_sala_porta.png", "sala/02_porta.webp"),
    ("03_sala_tatame.png", "sala/03_tatame.webp"),
    ("04_sala_mulher.png", "sala/04_mulher.webp"),
    ("05_sala_banco.png", "sala/05_banco.webp"),
    ("06_sala_teto.png", "sala/06_teto.webp"),
    ("07_sala_biombo_frente.png", "sala/07_biombo_frente.webp"),
    ("budai_01_logo_completa.png", "budai/logo_completa.webp"),
    ("budai_02_logo_texto.png", "budai/logo_texto.webp"),
]

if __name__ == "__main__":
    for src_name, out_name in JOBS:
        process(SRC_DIR / src_name, OUT_DIR / out_name)
