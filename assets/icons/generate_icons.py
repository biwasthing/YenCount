#!/usr/bin/env python3
"""Generate original PWA icons and splash screens without third-party libraries."""

import struct
import zlib
from pathlib import Path

NAVY = (11, 31, 75, 255)
PANEL = (18, 42, 99, 255)
WHITE = (244, 246, 250, 255)
GRAY = (232, 237, 245, 255)
ORANGE = (224, 122, 31, 255)
INK = (11, 31, 75, 255)


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, width: int, height: int, pixels: bytes) -> None:
    raw = b"".join(b"\x00" + pixels[y * width * 4 : (y + 1) * width * 4] for y in range(height))
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def fill_rect(buf: bytearray, width: int, height: int, x0: int, y0: int, x1: int, y1: int, color: tuple[int, int, int, int]) -> None:
    x0 = max(0, x0)
    y0 = max(0, y0)
    x1 = min(width, x1)
    y1 = min(height, y1)
    if x0 >= x1 or y0 >= y1:
        return
    row = bytes(color) * (x1 - x0)
    span = (x1 - x0) * 4
    for y in range(y0, y1):
        start = (y * width + x0) * 4
        buf[start : start + span] = row


def fill_round_rect(buf: bytearray, width: int, height: int, x0: int, y0: int, x1: int, y1: int, radius: int, color: tuple[int, int, int, int]) -> None:
    radius = max(0, radius)
    for y in range(max(0, y0), min(height, y1)):
        for x in range(max(0, x0), min(width, x1)):
            dx = 0
            dy = 0
            if x < x0 + radius:
                dx = x0 + radius - x
            elif x >= x1 - radius:
                dx = x - (x1 - radius - 1)
            if y < y0 + radius:
                dy = y0 + radius - y
            elif y >= y1 - radius:
                dy = y - (y1 - radius - 1)
            if dx and dy and dx * dx + dy * dy > radius * radius:
                continue
            i = (y * width + x) * 4
            buf[i : i + 4] = bytes(color)


def draw_mark(buf: bytearray, width: int, height: int, left: int, top: int, size: int) -> None:
    fill_round_rect(buf, width, height, left, top, left + size, top + size, size // 8, PANEL)
    pad = size // 8
    fill_round_rect(buf, width, height, left + pad, top + pad, left + size - pad, top + pad + size // 5, size // 28, WHITE)

    cx = left + size // 2
    cy = top + pad + size // 10
    arm = size // 16
    thick = max(2, size // 48)
    fill_rect(buf, width, height, cx - arm, cy - arm // 2, cx + arm, cy - arm // 2 + thick, INK)
    fill_rect(buf, width, height, cx - arm, cy, cx + arm, cy + thick, INK)
    fill_rect(buf, width, height, cx - thick // 2, cy - arm, cx + thick // 2, cy + arm, INK)
    fill_rect(buf, width, height, cx - arm // 2, cy - arm, cx - arm // 2 + thick, cy - arm // 3, INK)
    fill_rect(buf, width, height, cx + arm // 2 - thick, cy - arm, cx + arm // 2, cy - arm // 3, INK)

    row_h = size // 11
    y = top + pad + size // 4
    fill_round_rect(buf, width, height, left + pad, y, left + size - pad, y + row_h, size // 40, GRAY)
    y += row_h + size // 24
    fill_round_rect(buf, width, height, left + pad, y, left + size - pad, y + row_h, size // 40, GRAY)
    y += row_h + size // 24
    fill_round_rect(buf, width, height, left + pad, y, left + pad + (size - pad * 2) * 3 // 5, y + row_h, size // 40, ORANGE)


def draw_icon(size: int, maskable: bool) -> bytes:
    buf = bytearray(size * size * 4)
    fill_rect(buf, size, size, 0, 0, size, size, NAVY)
    inset = size // 6 if maskable else size // 12
    draw_mark(buf, size, size, inset, inset, size - inset * 2)
    return bytes(buf)


def draw_splash(width: int, height: int) -> bytes:
    buf = bytearray(width * height * 4)
    fill_rect(buf, width, height, 0, 0, width, height, NAVY)
    mark = min(width, height) // 3
    left = (width - mark) // 2
    top = (height - mark) // 2 - mark // 10
    draw_mark(buf, width, height, left, top, mark)
    bar_w = mark // 2
    bar_h = max(8, mark // 18)
    bar_x = (width - bar_w) // 2
    bar_y = top + mark + mark // 8
    fill_round_rect(buf, width, height, bar_x, bar_y, bar_x + bar_w, bar_y + bar_h, bar_h // 2, ORANGE)
    return bytes(buf)


def main() -> None:
    icon_dir = Path(__file__).resolve().parent
    splash_dir = icon_dir.parent / "splash"
    splash_dir.mkdir(parents=True, exist_ok=True)

    icons = (
        (180, "apple-touch-icon.png", False),
        (192, "icon-192.png", False),
        (512, "icon-512.png", False),
        (192, "icon-192-maskable.png", True),
        (512, "icon-512-maskable.png", True),
    )
    for size, name, maskable in icons:
        write_png(icon_dir / name, size, size, draw_icon(size, maskable))
        print(f"wrote {name}")

    splashes = (
        (750, 1334),
        (828, 1792),
        (1125, 2436),
        (1170, 2532),
        (1179, 2556),
        (1242, 2688),
        (1284, 2778),
        (1290, 2796),
        (1536, 2048),
        (1668, 2388),
        (2048, 2732),
    )
    for width, height in splashes:
        name = f"splash-{width}x{height}.png"
        write_png(splash_dir / name, width, height, draw_splash(width, height))
        print(f"wrote {name}")


if __name__ == "__main__":
    main()
