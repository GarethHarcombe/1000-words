"""Makes the recoloured caravan parts used on the My Caravan screen.

Reads the original artwork in assets/images/good-icons and writes smaller, recoloured copies to
assets/images/caravan-parts. Run from the repo root: python3 scripts/make_caravan_variants.py
Needs Pillow and numpy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SRC = Path("assets/images/good-icons")
OUT = Path("assets/images/caravan-parts")

BODY_GREEN = np.array([186, 202, 193], float)
BODY_COLOURS = {
    "green": (186, 202, 193),
    "blue": (147, 167, 177),
    "rose": (212, 176, 176),
    "yellow": (230, 214, 169),
}
WHEEL_COLOURS = {
    "grey": (165, 165, 165),
    "cream": (240, 230, 200),
    "blue": (120, 160, 185),
    "rose": (205, 150, 150),
}
WING_COLOURS = {"white": (237, 237, 237), "green": (82, 138, 62), "gold": (250, 222, 150)}
LUGGAGE_HUES = {"blue": 0.58, "yellow": 0.12}


def load(name):
    return np.array(Image.open(SRC / name).convert("RGBA")).astype(float)


def save(pixels, name, width):
    image = Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8), "RGBA")
    image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    image.save(OUT / f"{name}.png", optimize=True)


def recolour_body(pixels, colour):
    """Repaints the green panels and their antialiased edges, leaving glass and trim alone."""
    rgb = pixels[..., :3]
    flat = np.abs(rgb - BODY_GREEN).max(axis=2) < 6
    near = Image.fromarray((flat * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    shade = rgb.mean(axis=2) / BODY_GREEN.mean()
    mask = (np.array(near) > 0) & (shade <= 1.03)
    out = pixels.copy()
    out[mask, :3] = shade[mask, None] * np.array(colour, float)
    return out


def recolour_wings(pixels, colour):
    out = pixels.copy()
    out[..., :3] = pixels[..., :3] / 237 * np.array(colour, float)
    return out


def recolour_wheel(pixels, colour):
    """Repaints the hub (light grey) but not the tyre (dark grey)."""
    value = pixels[..., :3].mean(axis=2)
    t = np.clip((value - 70) / (165 - 70), 0, 1)[..., None]
    out = pixels.copy()
    out[..., :3] = pixels[..., :3] * (1 - t) + np.array(colour, float) * t
    return out


def tint(pixels, hue):
    """Moves every colour close to one hue, keeping light and dark as they were."""
    hsv = np.array(Image.fromarray(pixels[..., :3].astype(np.uint8)).convert("HSV")).astype(float)
    hsv[..., 0] = ((hue + (hsv[..., 0] / 255 - 0.5) * 0.08) % 1) * 255
    hsv[..., 1] = np.clip(hsv[..., 1] * 0.8 + 90, 0, 255)
    hsv[..., 2] = np.clip(hsv[..., 2] * 1.1 + 10 * (hsv[..., 2] > 60), 0, 255)
    rgb = np.array(Image.fromarray(hsv.astype(np.uint8), "HSV").convert("RGB")).astype(float)
    return np.dstack([rgb, pixels[..., 3]])


def main():
    OUT.mkdir(parents=True, exist_ok=True)

    body, shell = load("Campervan WITHOUT WHEELS.png"), load("caravan_shell.png")
    for name, colour in BODY_COLOURS.items():
        save(recolour_body(body, colour), f"body-{name}", 1200)
        save(recolour_body(shell, colour), f"shell-{name}", 600)

    for end in ("front", "back"):
        wheel = load(f"{end}_wheel_caravan.png")
        for name, colour in WHEEL_COLOURS.items():
            save(recolour_wheel(wheel, colour), f"wheel-{end}-{name}", 240)

    wings = load("Campervan wingss.png")
    for name, colour in WING_COLOURS.items():
        save(recolour_wings(wings, colour), f"wings-{name}", 700)

    for name, source, width in (
        ("suitcases", "suitcases.png", 600),
        ("luggage", "thiclnes.png", 900),
        ("surf", "surf.png", 1000),
    ):
        pixels = load(source)
        save(pixels, name, width)
        for colour, hue in LUGGAGE_HUES.items():
            save(tint(pixels, hue), f"{name}-{colour}", width)


if __name__ == "__main__":
    main()
