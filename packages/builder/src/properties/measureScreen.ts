import type { Shape } from '@mfdiy/schema';

type WebkitDocument = Document & {
  webkitExitFullscreen?: () => void;
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
};

type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => void };

/** Longer than any browser takes to go fullscreen; past it, the screen's own size is used. */
const FULLSCREEN_TIMEOUT = 1500;

function fullscreenElement(): Element | null {
  return document.fullscreenElement ?? (document as WebkitDocument).webkitFullscreenElement ?? null;
}

function windowShape(): Shape {
  return { width: window.innerWidth, height: window.innerHeight };
}

/**
 * The screen's size, held the way it's held now: Safari on iOS gives it in portrait whichever way
 * the device is turned.
 */
function screenShape(): Shape {
  const long = Math.max(window.screen.width, window.screen.height);
  const short = Math.min(window.screen.width, window.screen.height);

  return window.matchMedia('(orientation: landscape)').matches
    ? { width: long, height: short }
    : { width: short, height: long };
}

function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()));
}

/** Resolves once the page is fullscreen, or with false if it can't be. */
function enterFullscreen(): Promise<boolean> {
  const webkit = document as WebkitDocument;
  const root = document.documentElement as WebkitElement;

  if (!(document.fullscreenEnabled || webkit.webkitFullscreenEnabled === true)) {
    return Promise.resolve(false);
  }

  return new Promise(resolve => {
    const done = (entered: boolean) => {
      clearTimeout(timeout);
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('webkitfullscreenchange', changed);
      resolve(entered);
    };
    const changed = () => done(fullscreenElement() !== null);
    const timeout = setTimeout(() => done(fullscreenElement() !== null), FULLSCREEN_TIMEOUT);

    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('webkitfullscreenchange', changed);

    if (root.requestFullscreen) {
      root.requestFullscreen().catch(() => done(false));
    } else if (root.webkitRequestFullscreen) {
      root.webkitRequestFullscreen();
    } else {
      done(false);
    }
  });
}

function exitFullscreen(): void {
  if (document.exitFullscreen) {
    void document.exitFullscreen().catch(() => undefined);
  } else {
    (document as WebkitDocument).webkitExitFullscreen?.();
  }
}

/**
 * The shape of the screen this page is on, as an MFD shown fullscreen on it gets it
 * (builder/shapes-and-grids.md): the window's size while fullscreen, so bars the browser or the
 * system keep aren't counted. Goes fullscreen for a moment to measure it, unless it already is; where
 * it can't, such as Safari on an iPhone, the screen's own size, turned the way the device is held.
 * Call it from a press, as browsers only go fullscreen for one.
 */
export async function measureScreen(): Promise<Shape> {
  if (fullscreenElement() !== null) {
    return windowShape();
  }

  if (!(await enterFullscreen())) {
    return screenShape();
  }

  // The window takes its new size after the fullscreen change, by the next frames.
  await nextFrame();
  await nextFrame();

  const shape = windowShape();

  exitFullscreen();

  return shape;
}
