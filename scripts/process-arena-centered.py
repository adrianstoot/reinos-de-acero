from pathlib import Path

from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "assets" / "environment" / "arena_detail_reference.png"
DESTINATION = ROOT / "public" / "assets" / "environment" / "arena_board.png"


def main() -> None:
    source = Image.open(SOURCE).convert("RGBA")
    crop = source.crop((0, 0, source.width, 1288))

    pad = 24
    padded = crop.resize((crop.width + pad * 2, crop.height), Image.Resampling.LANCZOS)
    padded = padded.filter(ImageFilter.GaussianBlur(6))
    padded.alpha_composite(crop, (pad, 0))

    output = padded.resize((1080, 1496), Image.Resampling.LANCZOS)
    DESTINATION.parent.mkdir(parents=True, exist_ok=True)
    output.save(DESTINATION)
    print(f"processed centered arena {DESTINATION}")


if __name__ == "__main__":
    main()
