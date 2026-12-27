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
