import { style } from '@vanilla-extract/css';

import { uiVars } from './vars.css.js';

/*
 * A switch's track and knob, shared by Switch and by a field that can be switched off (Field's
 * `onEnabledChange`): only what the design system's classes can't express. Hovering the row the
 * switch sits in lights it up, and the knob follows Base UI's `data-*` states.
 */

/** What hovering lights the switch up from: a Switch's whole row, or the switch alone. */
export const switchRow = style({
  position: 'relative'
});

const enabledHover = `${switchRow}:hover &:not([data-disabled])`;

/** Off: an outline with a grey knob. Both brighten a step on hover, like a field's border. */
export const switchTrack = style({
  backgroundColor: 'transparent',
  borderColor: uiVars['line.strong'],
  borderStyle: 'solid',
  position: 'relative',
  transition: `background-color ${uiVars['duration.short']} ease-out, border-color ${uiVars['duration.short']} ease-out`,
  zIndex: 1,

  selectors: {
    [enabledHover]: {
      borderColor: uiVars['line.bright']
    },
    '&[data-checked]:not([data-disabled])': {
      backgroundColor: uiVars['pressed']
    },
    '&[data-disabled]': {
      borderColor: uiVars['line'],
      borderStyle: 'dashed'
    }
  },

  '@media': {
    '(prefers-reduced-motion: reduce)': {
      transition: 'none'
    }
  }
});

/** On: the knob turns white and slides across; the track only takes a faint tint. */
export const switchThumb = style({
  backgroundColor: uiVars['line.strong'],
  transition: `background-color ${uiVars['duration.short']} ease-out, transform ${uiVars['duration.short']} ease-out`,

  selectors: {
    [enabledHover]: {
      backgroundColor: uiVars['line.bright']
    },
    '&[data-checked]': {
      backgroundColor: uiVars['accent.pressed'],
      transform: `translateX(${uiVars['spacing.4x']})`
    },
    [`${switchRow}:hover &[data-checked]:not([data-disabled])`]: {
      backgroundColor: uiVars['accent']
    },
    '&[data-disabled]': {
      backgroundColor: uiVars['line']
    }
  },

  '@media': {
    '(prefers-reduced-motion: reduce)': {
      transition: 'none'
    }
  }
});
