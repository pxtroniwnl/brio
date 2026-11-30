"""Build Brio's brand images from the Figma artwork in assets/brio/.

Outputs the README logo, app icon, Android adaptive icon layers, splash image,
favicon and README screenshots (from Playwright captures, if present).

Usage: uv run --no-project --with pillow python scripts/build_brand.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
BRAND = ROOT / "docs" / "brand"
SHOTS_IN = ROOT / ".playwright-mcp" / "app"
SHOTS_OUT = ROOT / "docs" / "screenshots"
FONTS = ROOT / "node_modules" / "@expo-google-fonts" / "figtree"

# Figma design tokens (src/ui/tokens.ts).
FONDO = (18, 18, 18)
SUPERFICIE = (30, 30, 30)
AMARILLO = (255, 227, 145)
TEXTO = (245, 241, 230)
SECUNDARIO = (176, 172, 163)


def brio(mood: str, height: int) -> Image.Image:
    img = Image.open(ASSETS / "brio" / f"{mood}.png").convert("RGBA")
    return img.resize((round(img.width * height / img.height), height), Image.LANCZOS)


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    name = {"black": "900Black/Figtree_900Black.ttf", "semibold": "600SemiBold/Figtree_600SemiBold.ttf"}[weight]
    return ImageFont.truetype(str(FONTS / name), size)


def paste_center(canvas: Image.Image, img: Image.Image, cx: int, cy: int) -> None:
    canvas.alpha_composite(img, (cx - img.width // 2, cy - img.height // 2))


def logo() -> None:
    """Horizontal logo for the README: Brio + wordmark + tagline on the app's dark card."""
    w, h = 1200, 400
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=48, fill=FONDO)
    d.ellipse((70, 50, 370, 350), fill=SUPERFICIE)
    paste_center(img, brio("con-ganas", 270), 220, 200)
    d.text((420, 95), "Brio", font=font("black", 150), fill=TEXTO)
    d.text((426, 262), "Tu compañero para no soltar el gym.", font=font("semibold", 38), fill=SECUNDARIO)
    d.rounded_rectangle((426, 330, 426 + 210, 330 + 8), radius=4, fill=AMARILLO)
    BRAND.mkdir(parents=True, exist_ok=True)
    img.save(BRAND / "logo.png")


def icons() -> None:
    # App icon (iOS and fallback): Brio on the dark background with the cover's halo.
    icon = Image.new("RGBA", (1024, 1024), FONDO + (255,))
    ImageDraw.Draw(icon).ellipse((112, 112, 912, 912), fill=SUPERFICIE)
    paste_center(icon, brio("con-ganas", 700), 512, 530)
    icon.convert("RGB").save(ASSETS / "icon.png")

    # Android adaptive icon: art inside the 66 % safe zone, separate background, monochrome mask.
    fg = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    paste_center(fg, brio("con-ganas", 560), 512, 520)
    fg.save(ASSETS / "android-icon-foreground.png")
    Image.new("RGBA", (1024, 1024), FONDO + (255,)).save(ASSETS / "android-icon-background.png")
    mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    mono.putalpha(fg.getchannel("A"))
    white = Image.new("RGBA", (1024, 1024), (255, 255, 255, 255))
    white.putalpha(fg.getchannel("A"))
    white.save(ASSETS / "android-icon-monochrome.png")

    # Splash: Brio alone (background color comes from app.json).
    splash = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    paste_center(splash, brio("feliz", 900), 512, 512)
    splash.save(ASSETS / "splash-icon.png")

    icon.convert("RGB").resize((48, 48), Image.LANCZOS).save(ASSETS / "favicon.png")


README_SCREENS = [
    "0-portada",
    "2-inicio",
    "3-sesion-en-curso",
    "7a-entreno-completo",
    "4c-mapa-de-fuerza",
    "5-rutinas",
    "4-progreso",
    "7c-logros",
    "8-composicion-corporal",
]


def screenshots() -> None:
    if not SHOTS_IN.exists():
        print("No Playwright captures found; skipping screenshots.")
        return
    SHOTS_OUT.mkdir(parents=True, exist_ok=True)
    for name in README_SCREENS:
        src = SHOTS_IN / f"{name}.png"
        if src.exists():
            Image.open(src).convert("RGB").resize((390, 844), Image.LANCZOS).save(SHOTS_OUT / f"{name}.png", optimize=True)


if __name__ == "__main__":
    logo()
    icons()
    screenshots()
    print("Brand images written to assets/, docs/brand/ and docs/screenshots/.")
