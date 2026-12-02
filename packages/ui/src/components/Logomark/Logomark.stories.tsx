import type { Meta, StoryObj } from '@storybook/react-vite';

import { Logomark } from './Logomark.js';

/** Accents of a few MFD themes, to see the logomark take each one. */
const colors = ['#59ff9c', '#ffb547', '#ff4fd8', '#4db8ff', '#1d1c19'];

const meta = {
  title: 'Components / Logomark',
  component: Logomark,
  argTypes: {
    color: { control: { type: 'select' }, options: [undefined, ...colors] }
  },
  args: {
    color: undefined
  }
} satisfies Meta<typeof Logomark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In the brand's own colour, Panel white. */
export const Default = {} satisfies Story;

/** Taking the accent of the page being edited. Pick another colour to see it fade across. */
export const PageAccent = { args: { color: '#59ff9c' } } satisfies Story;

/** An accent too dark to read on the chrome, such as Paper's ink: the logomark keeps the brand's colour. */
export const DarkAccent = { args: { color: '#1d1c19' } } satisfies Story;

/** A dark accent in a colour space other than sRGB still falls back. */
export const DarkAccentInOklch = { args: { color: 'oklch(0.3 0.1 260)' } } satisfies Story;
