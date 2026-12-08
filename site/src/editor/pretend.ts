import { whenInView } from '../inView.js';

/** The pretend pointer's id, apart from any real one, so a visitor's mouse never joins its drags. */
const POINTER_ID = 4242;

export type Point = { x: number; y: number };

/** Waits, or rejects as soon as the script is stopped. */
export function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);

      return;
    }

    const timer = setTimeout(resolve, ms);

    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true }
    );
  });
}

/** Resolves once something matching appears inside the root, checking every frame. */
export async function waitFor<T>(find: () => T | null | undefined, signal: AbortSignal, timeoutMs = 3000): Promise<T> {
  const started = performance.now();

  for (;;) {
    const found = find();

    if (found) {
      return found;
    }

    if (performance.now() - started > timeoutMs) {
      throw new Error('The editor never showed what the script waits for');
    }

    await wait(16, signal);
  }
}

/** The first element matching the selector whose text starts with `text`. */
export function byText(root: ParentNode, selector: string, text: string): HTMLElement | null {
  return (
    [...root.querySelectorAll<HTMLElement>(selector)].find(element => element.textContent?.trim().startsWith(text)) ??
    null
  );
}

export function centreOf(element: Element): Point {
  const rect = element.getBoundingClientRect();

  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** How long after a press the page is held where it is, while what the press opens settles. */
const HOLD_PAGE_MS = 500;

/** What a visitor does to scroll the page themselves; any of it lets go of a held page. */
const VISITOR_INPUT = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;

let letGo: (() => void) | null = null;
let letGoTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Keeps the page where it is for a while, unless the visitor scrolls it: a popup the editor opens
 * (a select's list) focuses and scrolls itself into view, which would scroll the page to the editor
 * from wherever the visitor is reading. Meanwhile, focusing or scrolling to anything may scroll the
 * editor's own boxes, but the page is put back at once, before it's drawn anywhere else; any other
 * scroll of the page is put back as it's heard. Holding it again holds it longer.
 */
function holdPage(ms: number) {
  clearTimeout(letGoTimer);
  letGoTimer = setTimeout(() => letGo?.(), ms);

  if (letGo) {
    return;
  }

  const { scrollX: left, scrollY: top } = window;
  const { focus } = HTMLElement.prototype;
  const { scrollIntoView } = Element.prototype;
  const controller = new AbortController();
  const { signal } = controller;

  function putBack() {
    if (window.scrollX !== left || window.scrollY !== top) {
      window.scrollTo({ behavior: 'instant', left, top });
    }
  }

  HTMLElement.prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
    focus.call(this, options);
    putBack();
  };
  Element.prototype.scrollIntoView = function (this: Element, options?: boolean | ScrollIntoViewOptions) {
    scrollIntoView.call(this, options);
    putBack();
  };
  window.addEventListener('scroll', putBack, { signal });

  for (const type of VISITOR_INPUT) {
    window.addEventListener(
      type,
      event => {
        if (event.isTrusted) {
          letGo?.();
        }
      },
      { capture: true, passive: true, signal }
    );
  }

  letGo = () => {
    HTMLElement.prototype.focus = focus;
    Element.prototype.scrollIntoView = scrollIntoView;
    controller.abort();
    clearTimeout(letGoTimer);
    letGo = null;
  };
}

/**
 * A pointer that moves and presses on its own, sending the editor the events a mouse would, so the
 * editor does the work itself: its library drag, its drop, its fields. It keeps its place relative
 * to the stage, so scrolling the page while it plays doesn't throw it off, rests before heading for
 * an element while the stage is out of view, so the script waits for the visitor, and never scrolls
 * the page itself.
 */
export class PretendPointer {
  #at: Point = { x: 0, y: 0 };
  /** What took the pointer when pressed, as a real one would be captured; else the window hears it. */
  #captured: Element | null = null;
  #draw: (at: Point, pressed: boolean) => void;
  #pressed = false;
  #stage: HTMLElement;
  #tempo: number;

  /** `tempo` scales how long it takes to glide, click and type: 0.5 is twice as fast. */
  constructor(stage: HTMLElement, draw: (at: Point, pressed: boolean) => void, tempo = 1) {
    this.#stage = stage;
    this.#draw = draw;
    this.#tempo = tempo;
  }

  #client(at: Point): Point {
    const rect = this.#stage.getBoundingClientRect();

    return { x: rect.left + at.x, y: rect.top + at.y };
  }

  #local(client: Point): Point {
    const rect = this.#stage.getBoundingClientRect();

    return { x: client.x - rect.left, y: client.y - rect.top };
  }

  #send(type: string, target: EventTarget, at: Point) {
    const client = this.#client(at);

    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        button: 0,
        buttons: this.#pressed ? 1 : 0,
        cancelable: true,
        clientX: client.x,
        clientY: client.y,
        isPrimary: true,
        pointerId: POINTER_ID,
        pointerType: 'mouse'
      })
    );
  }

  /** Puts the pointer somewhere without moving it there. */
  place(client: Point) {
    this.#at = this.#local(client);
    this.#draw(this.#at, this.#pressed);
  }

  /** Glides to a point on screen; while pressed, the window hears it move, as a drag. */
  async moveTo(client: Point, ms: number, signal: AbortSignal) {
    const from = this.#at;
    const to = this.#local(client);
    const started = performance.now();
    const length = ms * this.#tempo;

    for (;;) {
      const t = Math.min(1, (performance.now() - started) / length);
      const eased = ease(t);

      this.#at = { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased };
      this.#draw(this.#at, this.#pressed);

      if (this.#pressed) {
        this.#send('pointermove', this.#captured ?? window, this.#at);
      }

      if (t === 1) {
        return;
      }

      await wait(16, signal);
    }
  }

  async moveToElement(element: Element, ms: number, signal: AbortSignal) {
    await whenInView(this.#stage, signal);
    await this.moveTo(centreOf(element), ms, signal);
  }

  /**
   * Presses on an element, to drag it or out of it. A pretend pointer can't be captured, so an
   * element that asks to capture it is sent its moves and its release instead.
   */
  pressOn(element: Element) {
    const shim = element as Element & Partial<Pick<Element, 'releasePointerCapture' | 'setPointerCapture'>>;

    shim.setPointerCapture = (pointerId: number) => {
      if (pointerId === POINTER_ID) {
        this.#captured = element;
      } else {
        Element.prototype.setPointerCapture.call(element, pointerId);
      }
    };
    shim.releasePointerCapture = (pointerId: number) => {
      if (pointerId !== POINTER_ID) {
        Element.prototype.releasePointerCapture.call(element, pointerId);
      }
    };
    this.#pressed = true;
    this.#draw(this.#at, true);
    this.#send('pointerdown', element, this.#at);
  }

  /** Lets go, ending a drag. */
  release() {
    const captured = this.#captured;

    this.#pressed = false;
    this.#captured = null;
    this.#draw(this.#at, false);
    this.#send('pointerup', captured ?? window, this.#at);

    if (captured) {
      delete (captured as Partial<Element>).setPointerCapture;
      delete (captured as Partial<Element>).releasePointerCapture;
    }
  }

  /** Clicks an element where the pointer is, holding the page where the visitor has it. */
  async click(element: HTMLElement, signal: AbortSignal) {
    this.#draw(this.#at, true);
    await wait(90 * this.#tempo, signal);
    holdPage(HOLD_PAGE_MS);
    element.click();
    this.#draw(this.#at, false);
  }

  /** Types into a field a key at a time, as React hears typing. */
  async type(input: HTMLInputElement, text: string, signal: AbortSignal) {
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;

    for (let length = 1; length <= text.length; length++) {
      setValue.call(input, text.slice(0, length));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(170 * this.#tempo, signal);
    }
  }
}
