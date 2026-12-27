"""Builds every cursor pack from the chrome one, by remapping its light to another metal."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1])  # folder with the chrome drawings at 80 px
STATES = {  # name in the library: (file of the source, hotspot at 40 px)
    'arrow': ('arrow-metal', (5, 3)),
    'pointer': ('hand', (11, 1)),
    'press-1': ('hand-press-1', (11, 1)),
    'press-2': ('hand-press-2', (11, 1)),
    'grab': ('grab', (21, 24)),
    'grabbing': ('grabbing', (21, 24)),
    'rude': ('rude', (20, 1)),
}

def ramp(stops):
    """A 256-step colour ramp through (position, colour) stops."""
    xs = [s[0] * 255 for s in stops]
    cols = np.array([s[1] for s in stops], float)
    idx = np.arange(256)
    return np.stack([np.interp(idx, xs, cols[:, c]) for c in range(3)], 1)

def hexc(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]

RAMPS = {
    'gold': ramp([(0, hexc('#2a1400')), (.3, hexc('#7a4a08')), (.55, hexc('#d79a1e')), (.78, hexc('#ffd86b')), (1, hexc('#fff8dc'))]),
    'black': ramp([(0, hexc('#000000')), (.45, hexc('#0d0e12')), (.7, hexc('#2c2f38')), (.88, hexc('#8d93a3')), (1, hexc('#ffffff'))]),
    'rose': ramp([(0, hexc('#2b0d12')), (.3, hexc('#7d3a44')), (.55, hexc('#d88a8f')), (.8, hexc('#ffc9c2')), (1, hexc('#fff3ee'))]),
}

def metal(rgba, name):
    lum = np.asarray(rgba.convert('L'))
    out = RAMPS[name][lum].astype(np.uint8)
    return Image.fromarray(np.dstack([out, np.asarray(rgba)[..., 3]]), 'RGBA')

def holo(rgba):
    """Chrome whose colour runs through the rainbow across the drawing and with its light."""
    a = np.asarray(rgba).astype(float)
    lum = np.asarray(rgba.convert('L')).astype(float) / 255
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w]
    hue = ((xx + yy) / (w + h) * 1.1 + lum * 0.9 + 0.55) % 1
    sat = 0.55 * (1 - np.clip((lum - 0.8) / 0.2, 0, 1))  # highlights stay white
    val = np.clip(lum * 1.15 + 0.08, 0, 1)
    i = (hue * 6).astype(int) % 6
    f = hue * 6 - np.floor(hue * 6)
    p, q, t = val * (1 - sat), val * (1 - f * sat), val * (1 - (1 - f) * sat)
    r = np.choose(i, [val, q, p, p, t, val]); g = np.choose(i, [t, val, val, q, p, p]); b = np.choose(i, [p, p, t, val, val, q])
    return Image.fromarray(np.dstack([r * 255, g * 255, b * 255, a[..., 3]]).astype(np.uint8), 'RGBA')

PACKS = {
    'chrome': lambda im: im,
    'gold': lambda im: metal(im, 'gold'),
    'black': lambda im: metal(im, 'black'),
    'rose': lambda im: metal(im, 'rose'),
    'holo': holo,
}

for pack, make in PACKS.items():
    folder = ROOT / 'packs' / pack
    folder.mkdir(parents=True, exist_ok=True)
    for state, (source, _) in STATES.items():
        big = make(Image.open(SOURCE / f'{source}@2x.png').convert('RGBA'))
        big.save(folder / f'{state}@2x.png')
        if pack == 'chrome':
            small = Image.open(SOURCE / f'{source}.png').convert('RGBA')
        else:
            small = big.resize((40, 40), Image.LANCZOS)
        small.save(folder / f'{state}.png')
    (folder / 'pack.json').write_text(json.dumps({'name': pack, 'size': 40, 'hotspots': {s: list(h) for s, (_, h) in STATES.items()}}, indent=2) + '\n')
print('packs:', ', '.join(PACKS))
