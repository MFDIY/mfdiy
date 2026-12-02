import type { PropsWithChildren } from 'react';

import { Box } from '../Box/Box.js';

export type TextButtonProps = PropsWithChildren<{
  onClick: () => void;
}>;

/**
 * A button that reads as a link in running text, as `TextLink` does, for an action that goes
 * nowhere: such as showing another panel or resetting a field. A `span` with the button role rather
 * than a `button`, so it wraps across lines inside a paragraph; Enter and Space press it, as they
 * would a button. Takes its size from the text around it.
 */
export function TextButton({ children, onClick }: TextButtonProps) {
  return (
    <Box
      color={{ default: 'text', hover: 'accent', active: 'accent' }}
      cursor='pointer'
      onClick={onClick}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
      outlineColor='focus'
      outlineOffset='focus'
      outlineStyle={{ default: 'none', focusVisible: 'solid' }}
      outlineWidth='focus'
      role='button'
      tabIndex={0}
      tagName='span'
      textDecoration='underline'
      transitionDuration='short'
      transitionProperty='colors'
      transitionTimingFunction='ease-out'
    >
      {children}
    </Box>
  );
}
