// ===========================================================================
//  PHOTOGRAPHY
// ===========================================================================
//  Responsive image sets for the photographs on the site.
//
//  The files are generated from one original by `scripts/build-portrait.py`.
//  The site shows the same photograph in two shapes — a 4:5 portrait on
//  desktop and phones, a 1:1 square on tablets where the hero stacks and the
//  image spans the full column — so each shape is cut deliberately rather than
//  letting the browser crop one file two ways and hope the face survives.
//
//  To replace the photograph: run the script on the new original, keeping the
//  same filenames. Nothing in this file needs to change.
// ===========================================================================

const set = (name, widths, ext) =>
  widths.map((w) => `/images/dr-welborn-${name}-${w}.${ext} ${w}w`).join(', ');

const PORTRAIT_WIDTHS = [480, 720, 962];
const SQUARE_WIDTHS = [540, 814, 1086];

/** The tablet band, where the frame is square and spans the column. */
const TABLET = '(min-width: 40.0625rem) and (max-width: 62rem)';

export const drWelbornPortrait = {
  alt: 'Dr. J. Hearst Welborn, MD, standing in an operating room at the Pinole office',

  // Fallback for browsers that take none of the sources below.
  src: '/images/dr-welborn-portrait-962.jpg',
  width: 962,
  height: 1202,

  // Above the tablet band the frame is capped at 30rem (480px); below it the
  // image spans the column, which is the viewport less the page gutters.
  sizes: '(min-width: 62.0625rem) 480px, calc(100vw - 2.5rem)',

  // Ordered: the browser takes the first source whose media and type it can
  // use, so the square (tablet-only) entries have to come first.
  sources: [
    { media: TABLET, type: 'image/webp', srcset: set('square', SQUARE_WIDTHS, 'webp'), sizes: 'calc(100vw - 3rem)' },
    { media: TABLET, type: 'image/jpeg', srcset: set('square', SQUARE_WIDTHS, 'jpg'), sizes: 'calc(100vw - 3rem)' },
    { type: 'image/webp', srcset: set('portrait', PORTRAIT_WIDTHS, 'webp') },
    { type: 'image/jpeg', srcset: set('portrait', PORTRAIT_WIDTHS, 'jpg') },
  ],
};

// The photograph in the homepage "Meet your surgeon" section. Separate files
// from the portrait above, so the hero is unaffected.
// Cut from a 1448 x 1086 original: portrait x 55-924, square x 0-1086, both
// full height, keeping his face and both hands in frame. Never upscaled.
export const drWelbornOffice = {
  alt: 'Dr. J. Hearst Welborn, MD, in blue scrubs at an imaging workstation showing X-rays of a foot',
  src: '/images/dr-welborn-office-portrait-869.jpg',
  width: 869,
  height: 1086,
  // This section's image column is capped at 26rem (416px) below desktop.
  sizes: '(min-width: 62.0625rem) 480px, (min-width: 28.5rem) 416px, calc(100vw - 2.5rem)',
  sources: [
    { media: TABLET, type: 'image/webp', srcset: set('office-square', SQUARE_WIDTHS, 'webp'), sizes: '416px' },
    { media: TABLET, type: 'image/jpeg', srcset: set('office-square', SQUARE_WIDTHS, 'jpg'), sizes: '416px' },
    { type: 'image/webp', srcset: set('office-portrait', [480, 720, 869], 'webp') },
    { type: 'image/jpeg', srcset: set('office-portrait', [480, 720, 869], 'jpg') },
  ],
};

// The photograph at the top of the About page. Separate files again, so the
// two homepage photographs are unaffected. Cut from a 1086 x 1448 original,
// centered on him: portrait x 176-856, y 275-1125; square x 86-946,
// y 280-1140. Never upscaled.
export const drWelbornCoat = {
  alt: 'Dr. J. Hearst Welborn, MD, in a white lab coat with his arms crossed, in front of anatomy posters',
  src: '/images/dr-welborn-coat-portrait-680.jpg',
  width: 680,
  height: 850,
  sizes: '(min-width: 62.0625rem) 480px, calc(100vw - 2.5rem)',
  sources: [
    { media: TABLET, type: 'image/webp', srcset: set('coat-square', [540, 860], 'webp'), sizes: 'calc(100vw - 3rem)' },
    { media: TABLET, type: 'image/jpeg', srcset: set('coat-square', [540, 860], 'jpg'), sizes: 'calc(100vw - 3rem)' },
    { type: 'image/webp', srcset: set('coat-portrait', [480, 680], 'webp') },
    { type: 'image/jpeg', srcset: set('coat-portrait', [480, 680], 'jpg') },
  ],
};
