"""Genera las imágenes web (WebP) de las certificaciones a partir de los PDF originales.

Los originales nunca se copian al repo: se leen desde una carpeta local (argumento o
variable CERTS_SRC) y solo se escriben derivados redactados en public/certs/.

Redacción:
  - oracle-candidate-id: el número de candidato de Oracle impreso al pie (identificador
    personal de Oracle Testing). Se cubre con el color de fondo vecino.
  - Además, en cualquier PDF con capa de texto se buscan patrones de datos personales
    (CURP, teléfono, matrícula del Tec, correo institucional). Si aparece alguno se cubre
    y queda registrado.

Cada redacción se autoverifica: la región debe quedar uniforme. Si no, el script falla.

Uso:
  python scripts/certs/build_images.py "D:/Documentos/cursos/certificados"
"""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "content" / "certifications.json"
OUT_DIR = ROOT / "public" / "certs"
MANIFEST = ROOT / "content" / "generated" / "cert-images.json"

RENDER_DPI = 200
FULL_WIDTH = 1400
THUMB_WIDTH = 480
FULL_QUALITY = 82
THUMB_QUALITY = 76
PAD_PT = 2.5

ORACLE_CANDIDATE = re.compile(r"^\d{9}[A-Z0-9]+$")
PERSONAL_PATTERNS = {
    "curp": re.compile(r"\b[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d\b"),
    "phone": re.compile(r"(?:\+?52[\s-]?)?\b\d{2,3}[\s-]?\d{3,4}[\s-]?\d{4}\b"),
    "tec-student-id": re.compile(r"\b[Aa]0\d{7}\b"),
    "institutional-email": re.compile(r"\b[\w.-]+@tec\.mx\b", re.I),
}


def load_items() -> list[dict]:
    data = json.loads(CONTENT.read_text(encoding="utf-8"))
    return data["items"]


def match_files(items: list[dict], src: Path) -> dict[str, Path]:
    pdfs = sorted(p for p in src.iterdir() if p.suffix.lower() == ".pdf")
    mapping: dict[str, Path] = {}
    used: dict[Path, str] = {}
    for it in items:
        if it.get("matchExact"):
            hits = [p for p in pdfs if p.name == it["match"]]
        else:
            hits = [p for p in pdfs if it["match"] in p.name]
        if len(hits) != 1:
            raise SystemExit(f"[{it['id']}] '{it['match']}' coincide con {len(hits)} archivos; debe ser exactamente 1")
        if hits[0] in used:
            raise SystemExit(f"[{it['id']}] el archivo ya está asignado a {used[hits[0]]}")
        mapping[it["id"]] = hits[0]
        used[hits[0]] = it["id"]
    unmatched = [p.name for p in pdfs if p not in used]
    if unmatched:
        print(f"AVISO: {len(unmatched)} PDF sin entrada en certifications.json: {len(unmatched)} archivo(s)")
    return mapping


def background_fill(img: Image.Image, box: tuple[int, int, int, int]) -> tuple[int, int, int]:
    """Color de fondo dominante en un marco alrededor de la caja."""
    x0, y0, x1, y1 = box
    m = 6
    frame = img.crop((max(0, x0 - m), max(0, y0 - m), min(img.width, x1 + m), min(img.height, y1 + m)))
    colors = frame.getcolors(frame.width * frame.height) or []
    colors.sort(reverse=True)
    return colors[0][1][:3] if colors else (255, 255, 255)


def find_redactions(page: pymupdf.Page, rules: list[str]) -> list[dict]:
    found = []
    for w in page.get_text("words"):
        x0, y0, x1, y1, text = w[0], w[1], w[2], w[3], w[4]
        reason = None
        if "oracle-candidate-id" in rules and ORACLE_CANDIDATE.match(text):
            reason = "oracle-candidate-id"
        else:
            for name, pat in PERSONAL_PATTERNS.items():
                if pat.search(text):
                    reason = name
                    break
        if reason:
            found.append({"reason": reason, "rect": [x0 - PAD_PT, y0 - PAD_PT, x1 + PAD_PT, y1 + PAD_PT]})
    return found


def redact(img: Image.Image, page: pymupdf.Page, found: list[dict]) -> list[dict]:
    sx = img.width / page.rect.width
    sy = img.height / page.rect.height
    applied = []
    for f in found:
        r = f["rect"]
        box = (int(r[0] * sx), int(r[1] * sy), int(r[2] * sx + 0.999), int(r[3] * sy + 0.999))
        color = background_fill(img, box)
        img.paste(color, box)
        stat = ImageStat.Stat(img.crop(box).convert("L"))
        if stat.stddev[0] > 0.5:
            raise SystemExit(f"Redacción no uniforme en {box} (stddev {stat.stddev[0]:.2f})")
        applied.append({"reason": f["reason"], "box": list(box), "imageSize": [img.width, img.height]})
    return applied


def save_webp(img: Image.Image, path: Path, width: int, quality: int) -> dict:
    out = img.copy()
    if out.width > width:
        h = round(out.height * width / out.width)
        out = out.resize((width, h), Image.LANCZOS)
    out.save(path, "WEBP", quality=quality, method=6)
    return {"src": f"/certs/{path.name}", "width": out.width, "height": out.height, "bytes": path.stat().st_size}


def main() -> None:
    src = Path(sys.argv[1] if len(sys.argv) > 1 else os.environ.get("CERTS_SRC", ""))
    if not src.is_dir():
        raise SystemExit("Indica la carpeta de PDFs originales (argumento o CERTS_SRC)")
    items = load_items()
    mapping = match_files(items, src)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)

    keep = set()
    manifest: dict[str, dict] = {}
    for it in items:
        if not it.get("show"):
            continue
        doc = pymupdf.open(mapping[it["id"]])
        page = doc[0]
        pix = page.get_pixmap(dpi=RENDER_DPI)
        img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        found = find_redactions(page, it.get("redact", []))
        missing = [r for r in it.get("redact", []) if r not in {f["reason"] for f in found}]
        if missing:
            raise SystemExit(f"[{it['id']}] se esperaba redactar {missing} y no se encontró en el PDF")
        applied = redact(img, page, found)
        full = save_webp(img, OUT_DIR / f"{it['id']}.webp", FULL_WIDTH, FULL_QUALITY)
        thumb = save_webp(img, OUT_DIR / f"{it['id']}-thumb.webp", THUMB_WIDTH, THUMB_QUALITY)
        keep.update({f"{it['id']}.webp", f"{it['id']}-thumb.webp"})
        manifest[it["id"]] = {"full": full, "thumb": thumb, "redactions": applied}
        print(f"{it['id']}: {full['width']}x{full['height']} ({full['bytes'] // 1024} KB), "
              f"thumb {thumb['bytes'] // 1024} KB, redacciones {[a['reason'] for a in applied]}")

    for stale in OUT_DIR.glob("*.webp"):
        if stale.name not in keep:
            stale.unlink()
            print(f"eliminado derivado obsoleto: {stale.name}")

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\n{len(manifest)} certificados procesados -> {OUT_DIR.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
