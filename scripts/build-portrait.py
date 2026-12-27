#!/usr/bin/env python3
"""
Build the responsive image set for Dr. Welborn's portrait.

The source is a single portrait photograph. The site shows it in two different
shapes — a 4:5 portrait on desktop and phones, a 1:1 square on tablets, where
the hero stacks and the image spans the full column — so rather than let CSS
crop one file two different ways and hope his face survives, each shape is cut
deliberately here and served with <picture>.

Crops were chosen by measuring the source: cap top at 11.5% of the height,
eyes at 22%, crossed arms 55-68%, hem at 80%, face centred at 54% across.

    pip install pillow
    python3 scripts/build-portrait.py path/to/original.png

Writes public/images/dr-welborn-{portrait,square}-{width}.{jpg,webp}
"""

import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'images'
QUALITY_JPEG = 82
QUALITY_WEBP = 80

# (name, crop as fractions of the source, output widths)
VARIANTS = [
    # 4:5. Lights above his head, cut mid-thigh — below the scrub hem and
    # clear of a joint. Shown at most 480px wide, so 962 covers 2x.
    ('portrait', dict(top=0.030, bottom=0.860, ratio=0.80, cx=0.54), [480, 720, 962]),
    # 1:1. Tighter: head to just below the crossed arms, stopping short of the
    # hem so the cut does not land on a line in the garment.
    ('square', dict(top=0.028, bottom=0.778, ratio=1.00, cx=0.50), [540, 814, 1086]),
]


def crop(im: Image.Image, top: float, bottom: float, ratio: float, cx: float) -> Image.Image:
    w, h = im.size
    y0, y1 = int(h * top), int(h * bottom)
    ch = y1 - y0
    cw = int(round(ch * ratio))
    if cw > w:  # the band is wider than the source; take full width and re-cut height
        cw = w
        ch = int(round(cw / ratio))
        y1 = min(h, y0 + ch)
        ch = y1 - y0
        cw = int(round(ch * ratio))
    x0 = max(0, min(w - cw, int(w * cx) - cw // 2))
    return im.crop((x0, y0, x0 + cw, y0 + ch))


def main() -> None:
    source = Path(sys.argv[1])
    im = Image.open(source).convert('RGB')
    OUT.mkdir(parents=True, exist_ok=True)
    print(f'source {im.size[0]} x {im.size[1]}')

    for name, box, widths in VARIANTS:
        base = crop(im, **box)
        print(f'\n{name}: cropped to {base.size[0]} x {base.size[1]} '
              f'(ratio {base.size[0] / base.size[1]:.3f})')
        for width in widths:
            if width > base.size[0]:
                print(f'  {width}w skipped — larger than the crop; never upscale')
                continue
            height = round(width * base.size[1] / base.size[0])
            resized = base.resize((width, height), Image.LANCZOS)
            for ext, kwargs in (
                ('jpg', dict(format='JPEG', quality=QUALITY_JPEG, optimize=True, progressive=True)),
                ('webp', dict(format='WEBP', quality=QUALITY_WEBP, method=6)),
            ):
                path = OUT / f'dr-welborn-{name}-{width}.{ext}'
                resized.save(path, **kwargs)
                print(f'  {path.name:<34} {width}x{height}  {path.stat().st_size / 1024:6.1f} KB')


if __name__ == '__main__':
    main()
