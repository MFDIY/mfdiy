import { uiVars } from '@mfdiy/ui';
import { globalStyle, style } from '@vanilla-extract/css';

/**
 * The header stays above everything the page lifts as it scrolls under it, the played editor's
 * pretend pointer included, which sits above popups at z-index 11 (`PlayedEditor.css.ts`); the style
 * props' z-indexes stop at 3.
 */
export const header = style({
  zIndex: 12
});

globalStyle(':root', {
  scrollPaddingBlockStart: `calc(${uiVars['size.control']} + 1px)`
});
