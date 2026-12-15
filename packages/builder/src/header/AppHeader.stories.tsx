import type { Meta, StoryObj } from '@storybook/react-vite';

import { amberCrt, pageToken } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { AppHeader, keepAwakeMethods, type AppHeaderProps } from './AppHeader.js';

const phone = { viewport: { value: 'mobile2', isRotated: false } };

const accents = {
  Cherenkov: pageToken('accent', undefined, undefined),
  'Amber CRT': pageToken('accent', amberCrt.tokens, undefined)
};

const homeTabs = [
  { label: 'Profiles', value: 'profiles' },
  { label: 'Themes', value: 'themes' }
];

const meta = {
  title: 'Builder/AppHeader',
  component: AppHeader,
  argTypes: {
    accent: { control: { type: 'select' }, options: [undefined, ...Object.values(accents)] },
    keepAwake: { control: { type: 'select' }, options: [undefined, ...keepAwakeMethods] },
    tabs: { control: false }
  },
  args: {
    accent: undefined,
    keepAwake: undefined,
    onConnect: undefined,
    onEdit: undefined,
    onFullscreen: undefined,
    onHome: undefined,
    tabs: undefined
  },
  render: args => <HeaderWithTabs {...args} />
} satisfies Meta<typeof AppHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Only the logomark. */
export const Default = {} satisfies Story;

/**
 * On the home page: the logomark, which is already home, the Profiles and Themes tabs, and the way to
 * connect a phone or tablet (app/connecting-a-device.md).
 */
export const Home = {
  args: { onConnect: fn(), tabs: { items: homeTabs, label: 'Home', onValueChange: fn(), value: 'profiles' } }
} satisfies Story;

/** On the home page on a phone. */
export const HomePhone = {
  args: { onConnect: fn(), tabs: { items: homeTabs, label: 'Home', onValueChange: fn(), value: 'themes' } },
  globals: phone
} satisfies Story;

/** On a profile: the logomark leads home, in the accent of the page shown; Edit and Fullscreen on the right. */
export const Profile = {
  args: { accent: accents.Cherenkov, onEdit: fn(), onFullscreen: fn(), onHome: fn() }
} satisfies Story;

export const ProfileAmber = {
  args: { accent: accents['Amber CRT'], onEdit: fn(), onFullscreen: fn(), onHome: fn() }
} satisfies Story;

/** Once engaged, how the screen is kept on, with a hint behind it (app/keeping-the-screen-on.md). */
export const KeptAwake = {
  args: { accent: accents.Cherenkov, keepAwake: 'video', onEdit: fn(), onFullscreen: fn(), onHome: fn() }
} satisfies Story;

/** Where the browser refused, a warning, whose hint points to the device's settings. */
export const ScreenMayTurnOff = {
  args: { accent: accents.Cherenkov, keepAwake: 'unavailable', onEdit: fn(), onFullscreen: fn(), onHome: fn() },
  globals: phone,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Screen may turn off' }));
    await expect(await within(canvasElement.ownerDocument.body).findByText(/won’t keep the screen on/)).toBeVisible();
  }
} satisfies Story;

/** Where the browser can't go fullscreen (Safari on an iPhone), there's no button for it. */
export const WithoutFullscreen = {
  args: { accent: accents.Cherenkov, onEdit: fn(), onHome: fn() },
  globals: phone
} satisfies Story;

export const Phone = {
  args: { accent: accents.Cherenkov, onEdit: fn(), onFullscreen: fn(), onHome: fn() },
  globals: phone
} satisfies Story;

/** Each control does one thing. */
export const Pressing = {
  args: {
    onConnect: fn(),
    onEdit: fn(),
    onFullscreen: fn(),
    onHome: fn(),
    tabs: { items: homeTabs, label: 'Home', onValueChange: fn(), value: 'profiles' }
  },
  tags: ['!dev', '!visual'],
  play: async ({ args, canvasElement }) => {
    const header = within(canvasElement);

    await userEvent.click(header.getByRole('button', { name: 'Home' }));
    await expect(args.onHome).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Connect a device' }));
    await expect(args.onConnect).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Edit' }));
    await expect(args.onEdit).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Fullscreen' }));
    await expect(args.onFullscreen).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('tab', { name: 'Themes' }));
    await expect(args.tabs?.onValueChange).toHaveBeenCalledWith('themes');
    await expect(header.getByRole('tab', { name: 'Themes' })).toHaveAttribute('aria-selected', 'true');
  }
} satisfies Story;

/** The tabs are controlled; in a story, something has to hold the tab shown, like a page would. */
function HeaderWithTabs({ tabs, ...restProps }: AppHeaderProps) {
  const [value, setValue] = useState(tabs?.value);

  return (
    <Box backgroundColor='surface' borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline'>
      <AppHeader
        {...restProps}
        tabs={
          tabs && value !== undefined
            ? {
                ...tabs,
                onValueChange: next => {
                  setValue(next);
                  tabs.onValueChange(next);
                },
                value
              }
            : undefined
        }
      />
    </Box>
  );
}
