import { token } from '@mfdiy/instruments';
import { uiVars } from '@mfdiy/ui';
import { keyframes, style, styleVariants } from '@vanilla-extract/css';

/*
 * Only what Bonsai's style props can't express: geometry computed from the canvas, and MFD tokens.
 * Everything else is a style prop.
 */

/** The theme's spacing, relative to the canvas instead of the viewport (the frame is a container). */
const gap = token('gap');

export const page = style({
  padding: gap,
  WebkitTouchCallout: 'none',
  WebkitUserSelect: 'none'
});

export const grid = style({ gap });

const arm = 4;

/** A quarter of a cross on each corner of a tile, drawn at the tile's size, as percentages place them. */
const crossTile = [
  `<rect x='0' y='-0.5' width='${arm}' height='1'/>`,
  `<rect x='-0.5' y='0' width='1' height='${arm}'/>`,
  `<rect x='100%' y='-0.5' width='${arm}' height='1' transform='translate(-${arm} 0)'/>`,
  `<rect x='100%' y='0' width='1' height='${arm}' transform='translate(-0.5 0)'/>`,
  `<rect x='0' y='100%' width='${arm}' height='1' transform='translate(0 -0.5)'/>`,
  `<rect x='-0.5' y='100%' width='1' height='${arm}' transform='translate(0 -${arm})'/>`,
  `<rect x='100%' y='100%' width='${arm}' height='1' transform='translate(-${arm} -0.5)'/>`,
  `<rect x='100%' y='100%' width='1' height='${arm}' transform='translate(-0.5 -${arm})'/>`
].join('');

const crossMask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg'>${crossTile}</svg>`)}")`;

/**
 * Reaches half a gap beyond the grid, so it divides exactly into cells and its crosses sit in the
 * middle of the gaps: faint crosses at every cell's corners, cut out of its colour, one cell to a
 * tile (`maskSize`, from the grid). The canvas also measures cell sizes from it.
 */
export const crosses = style({
  inset: `calc(${gap} / -2)`,
  maskImage: crossMask,
  WebkitMaskImage: crossMask
});

export const cover = style({ inset: `calc(${gap} * -1)` });

/** The MFD's own background, so the crosses don't show through widgets. */
export const content = style({ backgroundColor: token('background') });

const antsWidth = '2px';
const dash = 4;

const light = uiVars['canvas.selection.light'];
const dark = uiVars['canvas.selection.dark'];

const along = (angle: string) => `linear-gradient(${angle}, ${light} 50%, ${dark} 50%)`;

const across = `${dash * 2}px ${antsWidth}`;
const down = `${antsWidth} ${dash * 2}px`;

const march = keyframes({
  from: { backgroundPosition: `0 0, 0 100%, 0 0, 100% 0` },
  to: { backgroundPosition: `${dash * 2}px 0, -${dash * 2}px 100%, 0 -${dash * 2}px, 100% ${dash * 2}px` }
});

/**
 * The selection's marching ants, just outside the widget: light and dark dashes on each side,
 * marching clockwise, so they show on any theme; standing still with reduced motion.
 */
export const ants = style({
  animation: `${march} 400ms linear infinite`,
  backgroundImage: [along('90deg'), along('90deg'), along('0deg'), along('0deg')].join(', '),
  backgroundPosition: `0 0, 0 100%, 0 0, 100% 0`,
  backgroundRepeat: 'repeat-x, repeat-x, repeat-y, repeat-y',
  backgroundSize: [across, across, down, down].join(', '),
  inset: `calc(${antsWidth} * -1)`,

  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' }
  }
});

const handleSize = uiVars['size.canvas.handle'];

// Handles reach half their size into the widget, but always leave its middle free for dragging.
const insetX = `min(${handleSize} / 2, 30cqw)`;
const insetY = `min(${handleSize} / 2, 30cqh)`;

const centred = `calc(50% - ${handleSize} / 2)`;

/**
 * The middle handles, hidden where they'd crowd the corners: below two and a half handles, as the
 * corners reach half a handle in and the middle one is a whole handle wide. Handles grow on touch
 * screens, so they go sooner there. Bonsai's container conditions only know set widths.
 */
const crowded = (axis: 'height' | 'width') => ({
  '@container': { [`(${axis} < 60px)`]: { display: 'none' } },
  '@media': { '(any-pointer: coarse)': { '@container': { [`(${axis} < 110px)`]: { display: 'none' } } } }
});

export const handleColumn = styleVariants({
  '-1': { left: `calc(${insetX} - ${handleSize})` },
  '0': { left: centred, ...crowded('width') },
  '1': { right: `calc(${insetX} - ${handleSize})` }
});

export const handleRow = styleVariants({
  '-1': { top: `calc(${insetY} - ${handleSize})` },
  '0': { top: centred, ...crowded('height') },
  '1': { bottom: `calc(${insetY} - ${handleSize})` }
});

/**
 * The visible part of a handle, on the widget's edge wherever that runs through the hit target. Its
 * fill stops inside its rim, or it shows around the rim where the edge falls between pixels.
 */
export const knob = style({ backgroundClip: 'padding-box', transform: 'translate(-50%, -50%)' });

export const knobColumn = styleVariants({
  '-1': { left: `calc(100% - ${insetX})` },
  '0': { left: '50%' },
  '1': { left: insetX }
});

export const knobRow = styleVariants({
  '-1': { top: `calc(100% - ${insetY})` },
  '0': { top: '50%' },
  '1': { top: insetY }
});

/** Fits inside even the smallest area. Its ancestor is the size container. */
export const plus = style({
  height: 'min(36px, 70cqmin)',
  width: 'min(36px, 70cqmin)'
});
