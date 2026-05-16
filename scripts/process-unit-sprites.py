from collections import deque
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE_V2 = ROOT / "public" / "assets" / "generated" / "imagegen_units_sheet_source_v2.png"
SOURCE = SOURCE_V2 if SOURCE_V2.exists() else ROOT / "public" / "assets" / "generated" / "imagegen_units_sheet_source.png"
SOURCE_DOWN_V2 = ROOT / "public" / "assets" / "generated" / "imagegen_units_sheet_source_v2_down.png"
OUT_DIR = ROOT / "public" / "assets" / "sprites"

UNITS = ["archer", "lancer", "cavalry", "mage", "guard"]
FACINGS = ("up", "upLeft", "upRight", "down", "downLeft", "downRight")
STATE_COLUMNS = {
    "spawn": [0, 0, 1],
    "idle": [1, 2],
    "walk": [2, 3, 4, 5],
    "attack": [5, 6, 7, 8],
    "hit": [8],
    "death": [9, 9, 9, 9],
}


def is_chroma(pixel: tuple[int, int, int, int]) -> bool:
    r, g, b, a = pixel
    if a == 0:
        return True
    return (
        (g > 70 and g > r + 8 and g > b + 8 and r < 150 and b < 150)
        or (g > 22 and r < 14 and b < 18)
        or (g > 120 and r < 125 and b < 125)
    )


def is_fringe(pixel: tuple[int, int, int, int]) -> bool:
    r, g, b, a = pixel
    if a == 0:
        return False
    return (
        (g > r + 1 and g >= b and r < 110 and b < 110)
        or (a < 238 and g > r and g > b and r < 150 and b < 150)
    )


def clear_border_chroma(image: Image.Image) -> Image.Image:
    image = image.convert("RGBA")
    width, height = image.size
    flat = list(image.getdata())
    pixels = [flat[y * width : (y + 1) * width] for y in range(height)]
    visited = [[False for _ in range(width)] for _ in range(height)]
    queue: deque[tuple[int, int]] = deque()

    def push(x: int, y: int) -> None:
        if x < 0 or x >= width or y < 0 or y >= height or visited[y][x]:
            return
        visited[y][x] = True
        if is_chroma(pixels[y][x]):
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

    for _ in range(3):
        to_clear: list[tuple[int, int]] = []
        for y in range(1, height - 1):
            for x in range(1, width - 1):
                if not is_fringe(pixels[y][x]):
                    continue
                if any(pixels[ny][nx][3] == 0 for ny in range(y - 1, y + 2) for nx in range(x - 1, x + 2)):
                    to_clear.append((x, y))
        if not to_clear:
            break
        for x, y in to_clear:
            pixels[y][x] = (0, 0, 0, 0)

    cleaned = Image.new("RGBA", image.size, (0, 0, 0, 0))
    cleaned.putdata([pixel for row in pixels for pixel in row])
    return cleaned


def scrub_chroma_everywhere(image: Image.Image) -> Image.Image:
    image = image.convert("RGBA")
    pixels = list(image.getdata())
    cleaned: list[tuple[int, int, int, int]] = []
    for pixel in pixels:
        r, g, b, a = pixel
        if a == 0 or is_chroma(pixel) or is_fringe(pixel):
            cleaned.append((0, 0, 0, 0))
            continue
        # Despill a thin green edge without changing blue cloth or steel.
        if g > r + 8 and g > b + 8:
            g = max(r, b)
        cleaned.append((r, g, b, a))

    out = Image.new("RGBA", image.size, (0, 0, 0, 0))
    out.putdata(cleaned)
    return out


def alpha_bbox(image: Image.Image) -> tuple[int, int, int, int] | None:
    return image.getchannel("A").getbbox()


def contact_anchor_x(image: Image.Image) -> float:
    alpha = image.getchannel("A")
    bbox = alpha.getbbox()
    if not bbox:
        return image.width / 2

    left, top, right, bottom = bbox
    subject_h = max(1, bottom - top)
    lower_band_top = max(top, bottom - round(subject_h * 0.22))
    xs: list[int] = []

    for y in range(lower_band_top, bottom):
        for x in range(left, right):
            if alpha.getpixel((x, y)) > 42:
                xs.append(x)

    if len(xs) < 10:
        for y in range(top + subject_h // 2, bottom):
            for x in range(left, right):
                if alpha.getpixel((x, y)) > 42:
                    xs.append(x)

    if not xs:
        return (left + right) / 2

    xs.sort()
    return xs[len(xs) // 2]


def keep_primary_component(image: Image.Image) -> Image.Image:
    width, height = image.size
    flat = list(image.getdata())
    pixels = [flat[y * width : (y + 1) * width] for y in range(height)]
    visited = [[False for _ in range(width)] for _ in range(height)]
    components: list[list[tuple[int, int]]] = []

    for y in range(height):
        for x in range(width):
            if visited[y][x] or pixels[y][x][3] == 0:
                continue
            queue: deque[tuple[int, int]] = deque([(x, y)])
            visited[y][x] = True
            component: list[tuple[int, int]] = []
            while queue:
                cx, cy = queue.popleft()
                component.append((cx, cy))
                for ny in range(cy - 1, cy + 2):
                    for nx in range(cx - 1, cx + 2):
                        if nx < 0 or nx >= width or ny < 0 or ny >= height or visited[ny][nx]:
                            continue
                        visited[ny][nx] = True
                        if pixels[ny][nx][3] > 0:
                            queue.append((nx, ny))
            if len(component) > 16:
                components.append(component)

    if not components:
        return image

    primary = max(components, key=len)
    keep = set(primary)
    for y in range(height):
        for x in range(width):
            if pixels[y][x][3] > 0 and (x, y) not in keep:
                pixels[y][x] = (0, 0, 0, 0)

    cleaned = Image.new("RGBA", image.size, (0, 0, 0, 0))
    cleaned.putdata([pixel for row in pixels for pixel in row])
    return cleaned


def normalize_frame(crop: Image.Image, unit_id: str) -> Image.Image:
    crop = clear_border_chroma(crop)
    crop = keep_primary_component(crop)
    bbox = alpha_bbox(crop)
    if bbox:
        crop = crop.crop(bbox)

    canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    max_w = 232 if unit_id == "cavalry" else 196
    max_h = 220 if unit_id == "cavalry" else 206
    scale = min(max_w / crop.width, max_h / crop.height)
    new_size = (max(1, round(crop.width * scale)), max(1, round(crop.height * scale)))
    crop = crop.resize(new_size, Image.Resampling.LANCZOS)
    crop = clear_border_chroma(crop)
    crop = scrub_chroma_everywhere(crop)

    anchor_x = contact_anchor_x(crop)
    x = round(128 - anchor_x)
    x = max(3, min(256 - crop.width - 3, x))
    bottom_margin = 8 if unit_id == "cavalry" else 10
    y = 256 - crop.height - bottom_margin
    canvas.alpha_composite(crop, (x, y))
    return canvas


def rotate_frame(frame: Image.Image, degrees: int) -> Image.Image:
    if degrees == 0:
        return frame
    rotated = frame.rotate(degrees, resample=Image.Resampling.BICUBIC, expand=False, center=(128, 128))
    return clear_border_chroma(rotated)


def orient_frame(frame: Image.Image, facing: str, down_frame: Image.Image | None = None) -> Image.Image:
    if facing == "up":
        return frame
    if facing == "upLeft":
        return rotate_frame(frame, 32)
    if facing == "upRight":
        return rotate_frame(frame, -32)

    # Down facings need their own upright/front-biased art. Mirroring the up-facing
    # sprites vertically makes them read as fallen stickers on the arena.
    down = down_frame or frame
    if facing == "down":
        return clear_border_chroma(down)
    if facing == "downLeft":
        return rotate_frame(down, -24)
    if facing == "downRight":
        return rotate_frame(down, 24)
    return frame


def extract_frame(source: Image.Image, unit_id: str, row: int, col: int) -> Image.Image:
    source_w, source_h = source.size
    cell_w = source_w / 10
    cell_h = source_h / 5
    x0 = round(col * cell_w)
    x1 = round((col + 1) * cell_w)
    y0 = round(row * cell_h)
    y1 = round((row + 1) * cell_h)
    pad_x = 38 if unit_id == "cavalry" else 24
    pad_y = 20 if unit_id in {"cavalry", "mage"} else 14

    crop_box = (
        max(0, x0 - pad_x),
        max(0, y0 - pad_y),
        min(source_w, x1 + pad_x),
        min(source_h, y1 + pad_y),
    )
    return normalize_frame(source.crop(crop_box), unit_id)


def export_frame(
    source: Image.Image,
    down_source: Image.Image | None,
    unit_id: str,
    row: int,
    col: int,
    state: str,
    frame_index: int,
) -> None:
    frame = extract_frame(source, unit_id, row, col)
    down_frame = extract_frame(down_source, unit_id, row, col) if down_source else None
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    frame.save(OUT_DIR / f"unit_{unit_id}_{state}_{frame_index}.png")
    for facing in FACINGS:
        orient_frame(frame, facing, down_frame).save(OUT_DIR / f"unit_{unit_id}_{state}_{frame_index}_{facing}.png")


def main() -> None:
    source = Image.open(SOURCE).convert("RGBA")
    down_source = Image.open(SOURCE_DOWN_V2).convert("RGBA") if SOURCE_DOWN_V2.exists() else None
    for row, unit_id in enumerate(UNITS):
        for state, columns in STATE_COLUMNS.items():
            for frame_index, col in enumerate(columns):
                export_frame(source, down_source, unit_id, row, col, state, frame_index)
                print(f"processed {unit_id} {state} {frame_index}")


if __name__ == "__main__":
    main()
