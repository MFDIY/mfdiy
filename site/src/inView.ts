import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether the element is on screen, even partly, kept up to date as the page scrolls: so a section
 * out of view can rest, its flight stopped and its MFD held still. In view until it's first seen
 * to be out of it.
 */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true));

    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return inView;
}

function onScreen(element: Element): boolean {
  const rect = element.getBoundingClientRect();

  return rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
}

/** Resolves once the element is on screen, even partly, at once if it is; rejects if stopped first. */
export function whenInView(element: Element, signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    return Promise.reject(signal.reason);
  }

  if (onScreen(element)) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        resolve();
      }
    });

    observer.observe(element);
    signal.addEventListener(
      'abort',
      () => {
        observer.disconnect();
        reject(signal.reason);
      },
      { once: true }
    );
  });
}
