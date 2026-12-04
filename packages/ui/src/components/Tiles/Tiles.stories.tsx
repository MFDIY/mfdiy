import type { Meta, StoryObj } from '@storybook/react-vite';

import { stylePropArgTypes } from '../../../.storybook/stylePropArgTypes.js';
import { Placeholder } from '../Placeholder/Placeholder.js';

import { Tiles, tagNames } from './Tiles.js';

const meta = {
  title: 'Layout / Tiles',
  component: Tiles,
  argTypes: {
    children: { control: false },
    spacing: stylePropArgTypes['gap'],
    tagName: { control: { type: 'select' }, options: [undefined, ...tagNames] }
  },
  args: {
    children: Array.from({ length: 5 }, (_, index) => <Placeholder aspectRatio='16 / 10' key={index} />),
    spacing: undefined,
    tagName: undefined
  }
} satisfies Meta<typeof Tiles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

/** With a gap between tiles, as the home page lists themes. */
export const Spaced = {
  args: { spacing: '4x' }
} satisfies Story;

/** On a phone, one tile to a row. */
export const Phone = {
  args: { spacing: '4x' },
  globals: { viewport: { value: 'mobile2', isRotated: false } }
} satisfies Story;
