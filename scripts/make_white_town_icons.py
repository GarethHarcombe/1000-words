"""Generate the white map-marker versions of the town icons.

The source icons are full-colour illustrations with dark outlines. The map shows them as
white line art on the dark marker circle: dark (outline) pixels become transparent so the
circle shows through, and everything lighter becomes white, with a soft ramp between the
two so edges stay anti-aliased. Each icon is also trimmed to its content, centred on a
square canvas with a margin, and downsized (markers are at most ~40px across).

Usage (from the repo root):
    python3 scripts/make_white_town_icons.py

Reads assets/images/town-icons/*.png (and good-icons/CHURCH.png) and writes
assets/images/town-icons-white/<name>.png. Re-run after adding or changing an icon.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = sorted((ROOT / "assets/images/town-icons").glob("*.png")) + [
    ROOT / "assets/images/good-icons/CHURCH.png",
]
OUT_DIR = ROOT / "assets/images/town-icons-white"

SIZE = 256           # output canvas, px
CONTENT = 0.78       # fraction of the canvas the icon's longest side fills
DARK = 70            # luminance at or below this is outline -> fully transparent
LIGHT = 130          # luminance at or above this is fill -> fully white
MIN_ALPHA = 16       # source alpha below this counts as empty when trimming


def to_white(src: Image.Image) -> Image.Image:
    src = src.convert("RGBA")
    out = Image.new("RGBA", src.size, (255, 255, 255, 0))
    px_in, px_out = src.load(), out.load()
    w, h = src.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px_in[x, y]
            if a == 0:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            t = min(1.0, max(0.0, (lum - DARK) / (LIGHT - DARK)))
            px_out[x, y] = (255, 255, 255, round(a * t))
    return out


def fit_square(img: Image.Image, alpha_source: Image.Image) -> Image.Image:
    # Trim to the source drawing's bounds (outlines included, so icons keep their shape).
    mask = alpha_source.convert("RGBA").getchannel("A").point(lambda v: 255 if v >= MIN_ALPHA else 0)
    box = mask.getbbox()
    if box:
        img = img.crop(box)
    scale = SIZE * CONTENT / max(img.size)
    img = img.resize((max(1, round(img.width * scale)), max(1, round(img.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (255, 255, 255, 0))
    canvas.alpha_composite(img, ((SIZE - img.width) // 2, (SIZE - img.height) // 2))
    return canvas


def main() -> None:
    OUT_DIR.mkdir(exist_ok=True)
    for path in SOURCES:
        src = Image.open(path)
        # Downsize large sources first; the per-pixel pass is slow on 1.5k images.
        src.thumbnail((SIZE * 2, SIZE * 2), Image.LANCZOS)
        white = fit_square(to_white(src), src)
        name = path.stem.lower()
        white.save(OUT_DIR / f"{name}.png", optimize=True)
        print(f"{path.relative_to(ROOT)} -> {(OUT_DIR / f'{name}.png').relative_to(ROOT)}")


if __name__ == "__main__":
    main()
