from collections import deque
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
CARD_DIR = ROOT / "public" / "assets" / "cards"


def is_border_chroma(pixel: tuple[int, int, int, int]) -> bool:
    r, g, b, a = pixel
    if a == 0:
        return True
    return (
        (g > 76 and g > r + 6 and g > b + 6 and r < 130 and b < 130)
        or (g > 24 and r < 12 and b < 16)
        or (g > 115 and r < 120 and b < 120)
    )


def is_green_fringe(pixel: tuple[int, int, int, int]) -> bool:
    r, g, b, a = pixel
    if a == 0:
        return False
    return (
        (g > r + 1 and g >= b and r < 96 and b < 96)
        or (a < 232 and g > r and g > b and r < 140 and b < 140)
    )


def clear_border_chroma(pixels: list[list[tuple[int, int, int, int]]], width: int, height: int) -> None:
    visited = [[False for _ in range(width)] for _ in range(height)]
    queue: deque[tuple[int, int]] = deque()

    def push(x: int, y: int) -> None:
        if x < 0 or x >= width or y < 0 or y >= height or visited[y][x]:
            return
        visited[y][x] = True
        if is_border_chroma(pixels[y][x]):
            queue.append((x, y))

    for x in range(width):
        push(x, 0)
        push(x, height - 1)
    for y in range(height):
        push(0, y)
        push(width - 1, y)

    while queue:
        x, y = queue.popleft()
        pixels[y][x] = (0, 0, 0, 0)
        push(x + 1, y)
        push(x - 1, y)
        push(x, y + 1)
        push(x, y - 1)


def clear_fringe_near_transparency(pixels: list[list[tuple[int, int, int, int]]], width: int, height: int) -> None:
    for _ in range(3):
        to_clear: list[tuple[int, int]] = []
        for y in range(1, height - 1):
            for x in range(1, width - 1):
                if not is_green_fringe(pixels[y][x]):
                    continue
                touches_alpha = False
                for ny in range(y - 1, y + 2):
                    for nx in range(x - 1, x + 2):
                        if pixels[ny][nx][3] == 0:
                            touches_alpha = True
                            break
                    if touches_alpha:
                        break
                if touches_alpha:
                    to_clear.append((x, y))
        if not to_clear:
            return
        for x, y in to_clear:
            pixels[y][x] = (0, 0, 0, 0)


def clean_card(path: Path) -> None:
    image = Image.open(path).convert("RGBA")
    width, height = image.size
    flat = list(image.getdata())
    pixels = [flat[y * width : (y + 1) * width] for y in range(height)]

    clear_border_chroma(pixels, width, height)
    clear_fringe_near_transparency(pixels, width, height)

    cleaned = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    cleaned.putdata([pixel for row in pixels for pixel in row])
    cleaned.save(path)


def main() -> None:
    for path in sorted(CARD_DIR.glob("card_*_full.png")):
        clean_card(path)
        print(f"cleaned {path.name}")


if __name__ == "__main__":
    main()
