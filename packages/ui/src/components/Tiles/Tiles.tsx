import type { DesignSystem } from '../../styles/design-system.js';
import type { ReactNode } from 'react';

import { Box } from '../Box/Box.js';

import * as styles from './Tiles.css.js';

export const tagNames = ['div', 'section', 'ul'] as const satisfies (keyof HTMLElementTagNameMap)[];

export type TilesProps = {
  /** Each child becomes a tile; in a `ul`, each is an `li`. */
  children: ReactNode;
  /** The gap between tiles, across and down. */
  spacing?: DesignSystem['gap'] | undefined;
  /** The semantic HTML element used to represent this `Tiles` component. */
  tagName?: (typeof tagNames)[number] | undefined;
};

/**
 * Lays out tiles of equal width, such as cards, as many to a row as fit at a panel's width or
 * more, and at least one. A layout component: it sizes its tiles, which fill what they're given.
 */
export function Tiles({ children, spacing, tagName = 'div' }: TilesProps) {
  const list = tagName === 'ul';

  return (
    <Box
      className={styles.tiles}
      display='grid'
      gap={spacing}
      listStyleType={list ? 'none' : undefined}
      margin={list ? 'none' : undefined}
      padding={list ? 'none' : undefined}
      tagName={tagName}
      width='full'
    >
      {children}
    </Box>
  );
}
