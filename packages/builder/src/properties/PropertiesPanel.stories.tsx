import type { ProfileSettings } from './ProfileProperties.js';
import type { Catalogue } from '../palette/choices.js';
import type { Layout, Page as PageData } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { findStorybookTheme } from '@mfdiy/instruments/exploration';
import { Box } from '@mfdiy/ui/components';
import { useState } from 'react';
import { expect, screen, within } from 'storybook/test';

import { PropertiesPanel } from './PropertiesPanel.js';

const catalogue: Catalogue = {
  signals: [
    {
      id: 'fuel',
      label: 'Hydrogen fuel',
      group: 'Fuel',
      kind: 'number',
      min: 0,
      max: 100,
      unit: '%',
      thresholds: { low: { warning: 25, critical: 10 } }
    },
    {
      id: 'g-force',
      label: 'G-force',
      group: 'Flight',
      kind: 'number',
      min: -10,
      max: 15,
      unit: 'g',
      thresholds: { high: { warning: 7, critical: 9 }, low: { warning: -3, critical: -5 } }
    },
    { id: 'speed', label: 'Speed', group: 'Flight', kind: 'number', min: 0, max: 1400, steadyUpTo: 2, unit: 'm/s' },
    { id: 'gear', label: 'Landing gear down', group: 'Vehicle', kind: 'boolean' },
    {
      id: 'mode',
      label: 'Master mode',
      group: 'Flight',
      kind: 'enum',
      options: [
        { value: 'scm', label: 'SCM' },
        { value: 'nav', label: 'NAV' }
      ]
    }
  ],
  actions: [
    { id: 'gear-toggle', label: 'Landing gear', group: 'Vehicle', holdable: false },
    { id: 'lights-toggle', label: 'Lights', group: 'Vehicle', holdable: false }
  ]
};

const layout: Layout = {
  orientation: 'any',
  grid: { columns: 24, rows: 16 },
  areas: {
    fuel: { column: 1, row: 1, columnSpan: 4, rowSpan: 4 },
    'g-force': { column: 5, row: 1, columnSpan: 4, rowSpan: 4 },
    speed: { column: 9, row: 1, columnSpan: 4, rowSpan: 4 },
    gear: { column: 13, row: 1, columnSpan: 4, rowSpan: 4 },
    lights: { column: 17, row: 1, columnSpan: 4, rowSpan: 4 },
    empty: { column: 1, row: 5, columnSpan: 4, rowSpan: 4 },
    mode: { column: 5, row: 5, columnSpan: 4, rowSpan: 4 },
    'low-fuel': { column: 9, row: 5, columnSpan: 4, rowSpan: 4 },
    'to-combat': { column: 13, row: 5, columnSpan: 4, rowSpan: 4 },
    'steady-speed': { column: 17, row: 5, columnSpan: 4, rowSpan: 4 },
    caption: { column: 21, row: 5, columnSpan: 4, rowSpan: 2 },
    radar: { column: 21, row: 7, columnSpan: 4, rowSpan: 2 }
  }
};

const page: PageData = {
  id: 'flight',
  name: 'Flight',
  layouts: [layout],
  widgets: [
    {
      id: 'fuel',
      type: 'bar',
      bindings: { value: { signal: 'fuel', thresholds: { low: { warning: 25, critical: 10 } } } }
    },
    {
      id: 'g-force',
      type: 'bar',
      options: { label: 'G' },
      bindings: {
        value: {
          signal: 'g-force',
          thresholds: { high: { warning: 7, critical: 9 }, low: { warning: -3, critical: -5 } }
        }
      }
    },
    { id: 'speed', type: 'readout', options: { decimals: 1 }, bindings: { value: { signal: 'speed' } } },
    { id: 'gear', type: 'light', action: 'gear-toggle', bindings: { value: { signal: 'gear' } } },
    { id: 'lights', type: 'label', action: 'lights-toggle' },
    { id: 'empty', type: 'bar' },
    { id: 'mode', type: 'readout', options: { label: 'Mode', decimals: 2 }, bindings: { value: { signal: 'mode' } } },
    {
      id: 'low-fuel',
      type: 'light',
      options: { label: 'Low fuel' },
      bindings: { value: { signal: 'fuel', thresholds: { low: { warning: 20, critical: 10 } } } }
    },
    { id: 'to-combat', type: 'label', action: { page: 'combat' } },
    {
      id: 'steady-speed',
      type: 'readout',
      bindings: { value: { signal: 'speed', steadyUpTo: 2, updatesPerSecond: 4 } }
    },
    {
      id: 'speed-history',
      type: 'readout',
      bindings: { value: { signal: 'speed', history: { max: 400, seconds: 60 } } }
    },
    { id: 'new-light', type: 'light' },
    {
      id: 'fuel-across',
      type: 'bar',
      options: { orientation: 'horizontal', lowEnd: 'Empty', highEnd: 'Full' },
      bindings: {
        value: { signal: 'fuel', history: { seconds: 10 }, thresholds: { low: { warning: 25, critical: 10 } } }
      }
    },
    { id: 'caption', type: 'label', options: { label: 'Quantum', align: 'start' } },
    { id: 'radar', type: 'radar' }
  ]
};

/** The profile's pages, for page buttons (0018). */
const pages = [page, { id: 'combat', name: 'Combat' }];

type DemoProps = {
  catalogue: Catalogue;
  focusPageName: boolean;
  /** The profile's only page, which can't be deleted. */
  onlyPage: boolean;
  /** Shows the profile's settings, as after pressing the canvas's label (0006). */
  profile: boolean;
  selectedId: string | null;
  themeName: string;
  /** No page button leads to the page (0026). */
  unreachable: boolean;
};

/**
 * The panel fills whatever it's given; the container here starts at the sidebar's width and can be
 * resized from its corner. It keeps its own page and selection, so it can be used.
 */
function Demo({
  catalogue,
  focusPageName,
  onlyPage,
  profile,
  selectedId: initialSelection,
  themeName,
  unreachable
}: DemoProps) {
  const [current, setCurrent] = useState(page);
  const [settings, setSettings] = useState<ProfileSettings>({
    fit: 'contain',
    name: 'Fighter',
    shape: { width: 16, height: 10 }
  });
  const [selectedId, setSelectedId] = useState(initialSelection);
  const [currentLayout = layout] = current.layouts;

  return (
    <div
      data-resizable
      style={{
        height: '720px',
        maxHeight: '100dvh',
        maxWidth: '100vw',
        minWidth: '200px',
        outline: '1px dashed #9996',
        overflow: 'hidden',
        resize: 'both',
        width: '280px'
      }}
    >
      <Box backgroundColor='surface' height='full' padding='4x'>
        <PropertiesPanel
          catalogue={catalogue}
          documentTokens={findStorybookTheme(themeName)?.tokens}
          focusPageName={focusPageName}
          layout={currentLayout}
          onChange={setCurrent}
          onDelete={onlyPage ? undefined : () => undefined}
          onDuplicate={() => undefined}
          onProfileChange={setSettings}
          onSelect={setSelectedId}
          page={current}
          pages={pages}
          profile={profile ? settings : undefined}
          selectedId={selectedId}
          unreachable={unreachable}
        />
      </Box>
    </div>
  );
}

const meta = {
  title: 'Builder/PropertiesPanel',
  args: { catalogue, focusPageName: false, onlyPage: false, profile: false, selectedId: null, unreachable: false },
  render: (args, context) => <Demo {...args} themeName={String(context.globals['theme'] ?? '')} />
} satisfies Meta<Omit<DemoProps, 'themeName'>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** With nothing selected, the panel shows the page: its name and grid, with Duplicate and Delete. */
export const Page: Story = {};

/** No page button shows this page, so the MFD can't get to it; the editor says so (0026). */
export const UnreachablePage: Story = { args: { unreachable: true } };

/** A profile always has a page, so its only one can't be deleted. */
export const OnlyPage: Story = { args: { onlyPage: true } };

/** After pressing the canvas's label: the profile's name and shape, and what displays do on a screen of another shape (0006). */
export const Profile: Story = { args: { profile: true } };

/** A page just duplicated: its name is focused and selected, ready to rename (0023). */
export const PageJustDuplicated: Story = {
  args: { focusPageName: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Name' })).toHaveFocus();
  }
};

/** A fuel bar, warning when low: the signal's default thresholds, copied in when it was picked. */
export const Bar: Story = { args: { selectedId: 'fuel' } };

/** G-force is bad both ways, so both sides are on. */
export const BarWarningBothWays: Story = { args: { selectedId: 'g-force' } };

/** A readout of a number with no default thresholds; both sides are off. */
export const Readout: Story = { args: { selectedId: 'speed' } };

/** A readout with steady numbers and updates per second on, and a note that warnings don't wait for them (0018). */
export const ReadoutSteadied: Story = { args: { selectedId: 'steady-speed' } };

/** Switching steady numbers on starts at the signal's own limit; Reset turns both off again. */
export const SwitchingOnSteadyNumbers: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'speed' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.queryByRole('textbox', { name: 'Up to' })).not.toBeInTheDocument();
    await userEvent.click(panel.getByRole('switch', { name: 'Steady numbers' }));
    await expect(panel.getByRole('textbox', { name: 'Up to' })).toHaveValue('2');
    await userEvent.click(panel.getByRole('switch', { name: 'Limit updates per second' }));
    await expect(panel.getByRole('textbox', { name: 'Updates per second' })).toHaveValue('4');
    await userEvent.click(panel.getByRole('button', { name: 'Reset' }));
    await expect(panel.getByRole('switch', { name: 'Steady numbers' })).not.toBeChecked();
    await expect(panel.getByRole('switch', { name: 'Limit updates per second' })).not.toBeChecked();
  }
};

/** A readout with a minute of history, its top set to 400 m/s and its bottom the signal's own (0018). */
export const ReadoutWithHistory: Story = { args: { selectedId: 'speed-history' } };

/** Picking a window shows the range, from the signal's own; Reset turns history off again. */
export const PickingHistory: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'speed' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.queryByRole('textbox', { name: 'Top' })).not.toBeInTheDocument();
    await userEvent.click(panel.getByRole('combobox', { name: 'History' }));
    await userEvent.click(await screen.findByRole('option', { name: '1 min' }));
    await expect(panel.getByRole('switch', { name: 'Fill' })).not.toBeChecked();
    await expect(panel.getByRole('textbox', { name: 'Bottom' })).toHaveValue('0');
    await expect(panel.getByRole('textbox', { name: 'Top' })).toHaveValue('1,400');
    await userEvent.click(panel.getByRole('button', { name: 'Reset' }));
    await expect(panel.queryByRole('textbox', { name: 'Top' })).not.toBeInTheDocument();
  }
};

/**
 * A horizontal Bar with words at its ends: Orientation is a choice of two, all in view; its History
 * is a recent range, so it has only a window, no Fill, Top or Bottom (0018).
 */
export const BarAcross: Story = { args: { selectedId: 'fuel-across' } };

/** A Bar's History starts at 10 s, and Reset goes back to that rather than Off (0018). */
export const BarHistoryDefault: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'empty' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Signal: Not connected' }));
    await userEvent.click(await panel.findByRole('option', { name: /^G-force/ }));
    await expect(panel.getByRole('combobox', { name: 'History' })).toHaveTextContent('10 s');
    await expect(panel.queryByRole('switch', { name: 'Fill' })).not.toBeInTheDocument();
    await expect(panel.getByRole('button', { name: 'Reset' })).toBeDisabled();
    await userEvent.click(panel.getByRole('combobox', { name: 'History' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Off' }));
    await userEvent.click(panel.getByRole('button', { name: 'Reset' }));
    await expect(panel.getByRole('combobox', { name: 'History' })).toHaveTextContent('10 s');
  }
};

/** A readout of something that isn't a number has no thresholds. */
export const ReadoutOfAChoice: Story = { args: { selectedId: 'mode' } };

/** A light on an on/off signal, which also triggers an action: a lit button. */
export const LightWithAction: Story = { args: { selectedId: 'gear' } };

/** A light on a number: off while normal, amber and red as it crosses its thresholds. */
export const LightOnANumber: Story = { args: { selectedId: 'low-fuel' } };

/** A label with an action is a button: no data, only an action, and always centred (0018). */
export const LabelWithAction: Story = {
  args: { selectedId: 'lights' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('radiogroup', { name: 'Alignment' })).toBeNull();
  }
};

/** A label without an action is a caption, aligned as its author chooses (0018). */
export const Caption: Story = {
  args: { selectedId: 'caption' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio', { name: 'Left' })).toBeChecked();
  }
};

/** A page button: a widget whose action shows a page (0018). */
export const PageButton: Story = { args: { selectedId: 'to-combat' } };

/** A widget's action is a game action, or showing one of the profile's pages (0018). */
export const PickingAction: Story = {
  args: { selectedId: 'lights' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Action: Lights' }));
    await userEvent.click(await panel.findByRole('option', { name: /^Combat/ }));

    await expect(panel.getByRole('button', { name: 'Action: Show Combat' })).toBeInTheDocument();
  }
};

/**
 * A light given a page action while it has no data yet is lit by that page: it's on while the page
 * is shown, like a page button in a cockpit (0018).
 */
export const PageActionLightsALight: Story = {
  tags: ['!dev'],
  args: { selectedId: 'new-light' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Action: No action' }));
    await userEvent.click(await panel.findByRole('option', { name: /^Combat/ }));

    await expect(panel.getByRole('button', { name: 'Action: Show Combat' })).toBeInTheDocument();
    await expect(panel.getByRole('button', { name: 'Signal: Combat' })).toBeInTheDocument();
  }
};

/** Just added from the library: not connected to anything yet (0006). */
export const NotConnected: Story = { args: { selectedId: 'empty' } };

/** Choosing a widget's data replaces the panel, with a way back (0008). */
export const PickingData: Story = {
  args: { selectedId: 'fuel' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Signal: Hydrogen fuel' }));

    await expect(await within(canvasElement).findByRole('option', { name: /^Speed/ })).toBeInTheDocument();
    await expect(within(canvasElement).queryByRole('option', { name: /^Landing gear down/ })).not.toBeInTheDocument();
  }
};

/** Each type is shown with the widget's data; those that can't keep everything say what they drop. */
export const PickingType: Story = {
  args: { selectedId: 'gear' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Type: Light' }));

    await expect(await within(canvasElement).findByRole('option', { name: /^Bar/ })).toBeInTheDocument();
  }
};

/** Changing to a type that can't keep everything asks first, and says what would go (0023). */
export const SwapAsksFirst: Story = {
  args: { selectedId: 'gear' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Type: Light' }));
    await userEvent.click(await within(canvasElement).findByRole('option', { name: /^Bar/ }));

    await expect(await screen.findByRole('alertdialog', { name: 'Change to Bar?' })).toBeInTheDocument();
    await expect(screen.getByText('Lit by: Landing gear down')).toBeInTheDocument();
  }
};

/** Picking data copies the signal's default thresholds (0023). */
export const PickingDataCopiesDefaults: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'empty' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Signal: Not connected' }));
    await userEvent.click(await panel.findByRole('option', { name: /^G-force/ }));

    await expect(panel.getByRole('switch', { name: 'Warn when high' })).toBeChecked();
    await expect(panel.getByRole('switch', { name: 'Warn when low' })).toBeChecked();
  }
};

/** Switching a side on shows its levels; switching it off hides them. */
export const SwitchingASide: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'speed' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.queryByRole('textbox', { name: 'Warning' })).not.toBeInTheDocument();
    await userEvent.click(panel.getByRole('switch', { name: 'Warn when high' }));
    await expect(panel.getByRole('textbox', { name: 'Warning' })).toHaveValue('1,050');
  }
};

/** Duplicating selects the copy; removing goes back to the page. */
export const DuplicateAndRemove: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'fuel' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Duplicate' }));
    await expect(panel.getByRole('heading', { name: 'Hydrogen fuel' })).toBeInTheDocument();
    await userEvent.click(panel.getByRole('button', { name: 'Remove' }));
    await expect(panel.getByRole('heading', { name: 'Page' })).toBeInTheDocument();
  }
};

/** A widget of a type this version doesn't know, e.g. from a newer one, can only be removed. */
export const UnknownWidget: Story = { args: { selectedId: 'radar' } };

/** Removing a widget of an unknown type goes back to the page. */
export const RemovingAnUnknownWidget: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'radar' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.getByRole('heading', { name: 'radar' })).toBeInTheDocument();
    await userEvent.click(panel.getByRole('button', { name: 'Remove' }));
    await expect(panel.getByRole('heading', { name: 'Page' })).toBeInTheDocument();
  }
};
