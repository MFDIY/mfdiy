import type { MouseEvent, PointerEvent } from 'react';

/**
 * Event handlers that fire the instant an element is touched, not when it's released (ADR-0039). Each
 * pointer fires on its own, so several buttons can be pressed at once.
 */
export function pressHandlers(onPress: () => void, disabled = false) {
  return {
    onPointerDown(event: PointerEvent) {
      // Unlike `click`, `pointerdown` can still be delivered to a disabled button.
      if (event.button === 0 && !disabled) {
        onPress();
      }
    },
    /** A pressed button must not take the focus, or a stray Space or Enter would fire it again. */
    onMouseDown(event: MouseEvent) {
      event.preventDefault();
    },
    /** Assistive technology clicks without a pointer, which has no click count. */
    onClick(event: MouseEvent) {
      if (event.detail === 0 && !disabled) {
        onPress();
      }
    }
  };
}
