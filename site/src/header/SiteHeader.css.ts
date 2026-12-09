import { uiVars } from '@mfdiy/ui';
import { globalStyle } from '@vanilla-extract/css';

globalStyle(':root', {
  scrollPaddingBlockStart: `calc(${uiVars['size.control']} + 1px)`
});
