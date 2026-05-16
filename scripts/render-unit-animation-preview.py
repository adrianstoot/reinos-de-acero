from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SPRITES = ROOT / "public" / "assets" / "sprites"
OUT = ROOT / "artifacts" / "unit-animation-preview.png"

UNITS = ["archer", "lancer", "cavalry", "mage", "guard"]
ROWS = [
    ("walk up", "walk", "up", 4),
    ("walk down", "walk", "down", 4),
    ("attack up", "attack", "up", 4),
    ("death up", "death", "up", 4),
]


def main() -> None:
    cell = 96
    label_h = 24
    cols = len(UNITS) * 4
    rows = len(ROWS)
    image = Image.new("RGBA", (cols * cell, rows * (cell + label_h)), (16, 18, 20, 255))
    draw = ImageDraw.Draw(image)

    try:
        font = ImageFont.truetype("arial.ttf", 14)
    except OSError:
        font = ImageFont.load_default()

    for row_index, (label, state, facing, frames) in enumerate(ROWS):
        y0 = row_index * (cell + label_h)
        draw.text((6, y0 + 4), label, fill=(230, 220, 190), font=font)
        for unit_index, unit in enumerate(UNITS):
            for frame in range(frames):
                src = SPRITES / f"unit_{unit}_{state}_{frame}_{facing}.png"
                if not src.exists():
                    continue
                sprite = Image.open(src).convert("RGBA").resize((cell, cell), Image.Resampling.LANCZOS)
                x = (unit_index * 4 + frame) * cell
                image.alpha_composite(sprite, (x, y0 + label_h))
                draw.rectangle((x, y0 + label_h, x + cell - 1, y0 + label_h + cell - 1), outline=(64, 68, 74, 255))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT)
    print(OUT)


if __name__ == "__main__":
    main()
