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

/**
 * A pointer that moves and presses on its own, sending the editor the events a mouse would, so the
 * editor does the work itself: its library drag, its drop, its fields. It keeps its place relative
 * to the stage, so scrolling the page while it plays doesn't throw it off, and rests before heading
 * for an element while the stage is out of view, so the script waits for the visitor.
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

  /** Clicks an element where the pointer is. */
  async click(element: HTMLElement, signal: AbortSignal) {
    this.#draw(this.#at, true);
    await wait(90 * this.#tempo, signal);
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
