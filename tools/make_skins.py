"""Cuts a sheet of six cursors (3 by 2: arrow, pointer, press / grab, grabbing, rude) into a pack.

    python3 tools/make_skins.py <name> <sheet.png> [--pixel]

The sheet has a transparent background. Each cursor is cut out, brought to the size the chrome one has,
and its hotspot is measured where it points: the tip of the arrow, the fingertip, the middle of the palm.
--pixel redraws each cursor on a coarse grid with few colours, for a pack that is meant to look like pixel art.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SIZE = 40
ORDER = [['arrow', 'pointer', 'press'], ['grab', 'grabbing', 'rude']]
# how tall each cursor stands in the 40 px box, like the chrome ones
TALL = {'arrow': 31, 'pointer': 37, 'press-1': 35.5, 'press': 34, 'grab': 39, 'grabbing': 30, 'rude': 39}
WIDE = 38


def runs(filled, least):
    """Stretches of a row of booleans that are filled, as (start, end), dropping specks."""
    found, start = [], None
    for i, on in enumerate(list(filled) + [False]):
        if on and start is None:
            start = i
        elif not on and start is not None:
            if i - start >= least:
                found.append((start, i))
            start = None
    return found


def cut(sheet):
    """The six cursors of a sheet, as images trimmed to what is drawn."""
    alpha = np.asarray(sheet)[:, :, 3] > 40
    h, w = alpha.shape
    rows = runs(alpha.sum(axis=1) > 2, h // 20)
    if len(rows) != 2:
        # the two rows touch or a speck sits between them: split at the emptiest line near the middle
        band = alpha[h // 3: 2 * h // 3].sum(axis=1)
        mid = h // 3 + int(band.argmin())
        rows = [(0, mid), (mid, h)]
    out = {}
    for names, (top, bottom) in zip(ORDER, rows):
        strip = alpha[top:bottom]
        cols = runs(strip.sum(axis=0) > 2, w // 40)
        if len(cols) != 3:
            raise SystemExit(f'{len(cols)} cursors found in a row of 3: look at the sheet')
        for name, (left, right) in zip(names, cols):
            piece = sheet.crop((left, top, right, bottom))
            out[name] = piece.crop(piece.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
    return out


def tip(name, image):
    """Where the cursor points, in the pixels of the image."""
    alpha = np.asarray(image)[:, :, 3] > 128
    ys, xs = np.nonzero(alpha)
    if name == 'arrow':
        i = int((xs + ys).argmin())
        return int(xs[i]), int(ys[i])
    if name in ('grab', 'grabbing'):
        # the middle of the palm: lower in the open hand, whose fingers stand above it
        return (int(xs.min()) + int(xs.max())) // 2, int(ys.min() + (ys.max() - ys.min()) * (0.6 if name == 'grab' else 0.46))
    top = int(ys.min())
    near = xs[ys <= top + max(1, image.height // 40)]
    return int(round(near.mean())), top


def pixelate(image, cells):
    """The image redrawn on a grid of `cells` squares a side, hard edged, with few colours."""
    small = image.resize((cells, cells), Image.LANCZOS)
    data = np.asarray(small).copy()
    solid = data[:, :, 3] > 110
    rgb = Image.fromarray(data[:, :, :3]).quantize(6, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    data[:, :, :3] = np.asarray(rgb)
    data[:, :, 3] = np.where(solid, 255, 0)
    return Image.fromarray(data, 'RGBA')


def place(name, piece, scale, pixel):
    """The cursor in its box at `scale` times 40 px, and its hotspot at 40 px."""
    box = SIZE * scale
    k = min(TALL[name] * scale / piece.height, WIDE * scale / piece.width)
    drawn = piece.resize((max(1, round(piece.width * k)), max(1, round(piece.height * k))), Image.LANCZOS)
    canvas = Image.new('RGBA', (box, box), (0, 0, 0, 0))
    left = (box - drawn.width) // 2
    top = 1 * scale if name != 'grabbing' else (box - drawn.height) // 2 + scale
    if name == 'arrow':
        left, top = min(3 * scale, box - drawn.width), 2 * scale
    canvas.alpha_composite(drawn, (left, top))
    if pixel:
        canvas = pixelate(canvas, SIZE // 2).resize((box, box), Image.NEAREST)
    x, y = tip(name, canvas)
    return canvas, [min(SIZE - 1, round(x / scale)), min(SIZE - 1, round(y / scale))]


def main():
    name, sheet_path = sys.argv[1], sys.argv[2]
    pixel = '--pixel' in sys.argv
    pieces = cut(Image.open(sheet_path).convert('RGBA'))
    folder = Path(__file__).resolve().parent.parent / 'packs' / name
    folder.mkdir(parents=True, exist_ok=True)
    # the finger goes down in two steps: the first is the pointing hand drawn a little shorter, the second the pressed one
    drawings = {
        'arrow': ('arrow', pieces['arrow']), 'pointer': ('pointer', pieces['pointer']), 'press-1': ('press-1', pieces['pointer']),
        'press-2': ('press', pieces['press']), 'grab': ('grab', pieces['grab']), 'grabbing': ('grabbing', pieces['grabbing']),
        'rude': ('rude', pieces['rude']),
    }
    hotspots = {}
    for state, (shape, piece) in drawings.items():
        for scale, suffix in ((1, ''), (2, '@2x')):
            image, spot = place(shape, piece, scale, pixel)
            if scale == 1:
                hotspots[state] = spot
            image.save(folder / f'{state}{suffix}.png')
    (folder / 'pack.json').write_text(json.dumps({'name': name, 'size': SIZE, 'hotspots': hotspots}, indent=2) + '\n')
    print(name, hotspots)


if __name__ == '__main__':
    main()
