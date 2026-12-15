import type { ProfileSettings } from './ProfileProperties.js';
import type { Catalogue } from '../palette/choices.js';
import type { Layout, Page as PageData, ProfileThemes } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { findStorybookTheme } from '@mfdiy/instruments/storybook';
import { Box } from '@mfdiy/ui/components';
import { useState } from 'react';
import { expect, screen, userEvent, within } from 'storybook/test';

import { PropertiesPanel } from './PropertiesPanel.js';
import { ACTION_TAB, ALERTS_SECTION, HISTORY_SECTION, inputTab, STEADY_SECTION, WIDGET_TAB } from './tabs.js';

const VALUE_TAB = inputTab('value');

/** The tabs the stories' widgets have; a widget without the one picked opens Widget. */
const tabs = [WIDGET_TAB, VALUE_TAB, ACTION_TAB];

/** A slot's sections, and none open. */
const sections = [ALERTS_SECTION, HISTORY_SECTION, STEADY_SECTION, null];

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
    'fuel-critical': { column: 1, row: 9, columnSpan: 4, rowSpan: 4 },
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
      bindings: {
        value: {
          signal: 'fuel',
          thresholds: { low: { warning: { on: true, value: 25 }, critical: { on: true, value: 10 } } }
        }
      }
    },
    {
      id: 'g-force',
      type: 'bar',
      options: { label: 'G' },
      bindings: {
        value: {
          signal: 'g-force',
          thresholds: {
            high: { warning: { on: true, value: 7 }, critical: { on: true, value: 9 } },
            low: { warning: { on: true, value: -3 }, critical: { on: true, value: -5 } }
          }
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
      bindings: {
        value: {
          signal: 'fuel',
          thresholds: { low: { warning: { on: true, value: 20 }, critical: { on: true, value: 10 } } }
        }
      }
    },
    {
      id: 'fuel-critical',
      type: 'light',
      options: { label: 'Fuel' },
      bindings: {
        value: {
          signal: 'fuel',
          thresholds: { low: { warning: { on: false, value: 30 }, critical: { on: true, value: 10 } } }
        }
      }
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
        value: {
          signal: 'fuel',
          history: { seconds: 10 },
          thresholds: { low: { warning: { on: true, value: 25 }, critical: { on: true, value: 10 } } }
        }
      }
    },
    { id: 'caption', type: 'label', options: { label: 'Quantum', align: 'start' } },
    { id: 'radar', type: 'radar' }
  ]
};

/** The profile's pages, for page buttons (widgets/pressing.md). */
const pages = [page, { id: 'combat', name: 'Combat' }];

type DemoProps = {
  catalogue: Catalogue;
  focusPageName: boolean;
  /** The profile's only page, which can't be deleted. */
  onlyPage: boolean;
  /** Shows the profile's settings, as after pressing the canvas's label (builder/shapes-and-grids.md). */
  profile: boolean;
  /** A slot's section open at first. */
  section: string | null;
  selectedId: string | null;
  /** The tab open at first. */
  tab: string;
  themeName: string;
  /** The player's themes for the profile and its pages at first (ADR-0012). */
  themes: ProfileThemes | undefined;
  /** No page button leads to the page (builder/shared-subgrids.md). */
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
  section: initialSection,
  selectedId: initialSelection,
  tab: initialTab,
  themeName,
  themes: initialThemes,
  unreachable
}: DemoProps) {
  const [profileShown, setProfileShown] = useState(profile);
  const [themes, setThemes] = useState(initialThemes);
  const [current, setCurrent] = useState(page);
  const [settings, setSettings] = useState<ProfileSettings>({
    fit: 'contain',
    name: 'Fighter',
    shape: { width: 16, height: 10 }
  });
  const [selectedId, setSelectedId] = useState(initialSelection);
  const [tab, setTab] = useState(initialTab);
  const [section, setSection] = useState(initialSection);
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
          onSectionChange={setSection}
          onSelect={id => {
            setSelectedId(id);
            setProfileShown(false);
          }}
          onShowProfile={() => setProfileShown(true)}
          onTabChange={setTab}
          onThemesChange={setThemes}
          page={current}
          pages={pages}
          profile={profileShown ? settings : undefined}
          section={section}
          selectedId={selectedId}
          tab={tab}
          themes={themes}
          unreachable={unreachable}
        />
      </Box>
    </div>
  );
}

const meta = {
  title: 'Builder/PropertiesPanel',
  args: {
    catalogue,
    focusPageName: false,
    onlyPage: false,
    profile: false,
    section: null,
    selectedId: null,
    tab: WIDGET_TAB,
    themes: undefined,
    unreachable: false
  },
  argTypes: {
    section: { control: 'select', options: sections },
    tab: { control: 'select', options: tabs },
    themes: { control: false }
  },
  render: (args, context) => <Demo {...args} themeName={String(context.globals['theme'] ?? '')} />
} satisfies Meta<Omit<DemoProps, 'themeName'>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** With nothing selected, the panel shows the page: its name and grid, with Duplicate and Delete. */
export const Page: Story = {};

/** No page button shows this page, so the MFD can't get to it; the editor says so (builder/shared-subgrids.md). */
export const UnreachablePage: Story = { args: { unreachable: true } };

/** A profile always has a page, so its only one can't be deleted. */
export const OnlyPage: Story = { args: { onlyPage: true } };

/**
 * After pressing the canvas's label: the profile's name and shape, and what displays do on a screen
 * of another shape (builder/shapes-and-grids.md).
 */
export const Profile: Story = { args: { profile: true } };

/** The profile's theme chosen: every page wears it, unless the page overrides it (themes/choosing-a-theme.md). */
export const ProfileTheme: Story = { args: { profile: true, themes: { profile: 'amber-crt' } } };

/**
 * A page without a theme of its own wears the profile's, whose card is dashed; the note links to the
 * profile (themes/choosing-a-theme.md).
 */
export const PageWearsProfileTheme: Story = { args: { themes: { profile: 'amber-crt' } } };

/** A page overriding the profile's theme, with Reset to wear the profile's again (themes/choosing-a-theme.md). */
export const PageOverridesTheme: Story = { args: { themes: { pages: { flight: 'paper' }, profile: 'amber-crt' } } };

/** Reset clears the page's own theme, so it wears the profile's again (themes/choosing-a-theme.md). */
export const ResettingPageTheme: Story = {
  tags: ['!dev', '!visual'],
  args: { themes: { pages: { flight: 'paper' }, profile: 'amber-crt' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('radio', { name: 'Paper' })).toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('radio', { name: 'Paper' })).not.toBeChecked();
    await expect(canvas.getByText(/Uses the/)).toBeInTheDocument();
  }
};

/**
 * Choosing the profile's own theme on a page is the same as Reset: the page follows the profile
 * (themes/choosing-a-theme.md).
 */
export const ChoosingProfileThemeOnPage: Story = {
  tags: ['!dev', '!visual'],
  args: { themes: { pages: { flight: 'paper' }, profile: 'amber-crt' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('radio', { name: 'Amber CRT' }));
    await expect(canvas.getByRole('radio', { name: 'Amber CRT' })).not.toBeChecked();
    await expect(canvas.getByText(/Uses the/)).toBeInTheDocument();
  }
};

/** The note's link shows the profile's properties, where its theme is chosen (themes/choosing-a-theme.md). */
export const PageThemeLinksToProfile: Story = {
  tags: ['!dev', '!visual'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'profile’s theme' }));
    await expect(canvas.getByRole('heading', { name: 'Profile' })).toBeInTheDocument();
  }
};

/** A page just duplicated: its name is focused and selected, ready to rename (builder/properties-panel.md). */
export const PageJustDuplicated: Story = {
  args: { focusPageName: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox', { name: 'Name' })).toHaveFocus();
  }
};

/** A fuel bar, warning when low: the signal's default thresholds, copied in when it was picked. */
export const Bar: Story = { args: { selectedId: 'fuel' } };

/** G-force is bad both ways, so both sides are on. */
export const BarWarningBothWays: Story = { args: { section: ALERTS_SECTION, tab: VALUE_TAB, selectedId: 'g-force' } };

/** A readout of a number with no default thresholds; both sides are off. */
export const Readout: Story = { args: { section: ALERTS_SECTION, tab: VALUE_TAB, selectedId: 'speed' } };

/**
 * A readout with Reduce jitter by and Max updates per second on, and a note that alerts don't wait
 * for them (widgets/steady-numbers.md).
 */
export const ReadoutSteadied: Story = { args: { section: STEADY_SECTION, tab: VALUE_TAB, selectedId: 'steady-speed' } };

/** Off, Reduce jitter by shows greyed out at the signal's own limit; switched on, it starts there. Reset turns both off again. */
export const SwitchingOnSteadyNumbers: Story = {
  tags: ['!dev', '!visual'],
  args: { section: STEADY_SECTION, tab: VALUE_TAB, selectedId: 'speed' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.getByRole('textbox', { name: 'Reduce jitter by' })).toBeDisabled();
    await userEvent.click(panel.getByRole('switch', { name: 'Reduce jitter by' }));
    await expect(panel.getByRole('textbox', { name: 'Reduce jitter by' })).toBeEnabled();
    await expect(panel.getByRole('textbox', { name: 'Reduce jitter by' })).toHaveValue('2');
    await userEvent.click(panel.getByRole('switch', { name: 'Max updates per second' }));
    await expect(panel.getByRole('textbox', { name: 'Max updates per second' })).toHaveValue('4');
    await userEvent.click(panel.getByRole('button', { name: 'Reset' }));
    await expect(panel.getByRole('switch', { name: 'Reduce jitter by' })).not.toBeChecked();
    await expect(panel.getByRole('switch', { name: 'Max updates per second' })).not.toBeChecked();
  }
};

/** A readout with a minute of history, its top set to 400 m/s and its bottom the signal's own (widgets/history.md). */
export const ReadoutWithHistory: Story = {
  args: { section: HISTORY_SECTION, tab: VALUE_TAB, selectedId: 'speed-history' }
};

/** Off, Fill, Top and Bottom are greyed out; picking a window brings them in, from the signal's range. Reset turns history off again. */
export const PickingHistory: Story = {
  tags: ['!dev', '!visual'],
  args: { section: HISTORY_SECTION, tab: VALUE_TAB, selectedId: 'speed' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.getByRole('textbox', { name: 'Top' })).toBeDisabled();
    await userEvent.click(panel.getByRole('combobox', { name: 'History' }));
    await userEvent.click(await screen.findByRole('option', { name: '1 min' }));
    await expect(panel.getByRole('switch', { name: 'Fill' })).not.toBeChecked();
    await expect(panel.getByRole('textbox', { name: 'Bottom' })).toHaveValue('0');
    await expect(panel.getByRole('textbox', { name: 'Top' })).toHaveValue('1,400');
    await userEvent.click(panel.getByRole('button', { name: 'Reset' }));
    await expect(panel.getByRole('textbox', { name: 'Top' })).toBeDisabled();
  }
};

/**
 * A horizontal Bar with words at its ends: Orientation is a choice of two, all in view; its History
 * is a recent range, so it has only a window, no Fill, Top or Bottom (widgets/bar.md).
 */
export const BarAcross: Story = { args: { selectedId: 'fuel-across' } };

/** A Bar's History starts at 10 s, and Reset goes back to that rather than Off (widgets/bar.md). */
export const BarHistoryDefault: Story = {
  tags: ['!dev', '!visual'],
  args: { section: HISTORY_SECTION, tab: VALUE_TAB, selectedId: 'empty' },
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
export const ReadoutOfAChoice: Story = { args: { tab: VALUE_TAB, selectedId: 'mode' } };

/** A light on an on/off signal, which also triggers an action: a lit button. */
export const LightWithAction: Story = { args: { tab: ACTION_TAB, selectedId: 'gear' } };

/** A light on a number: off while normal, amber and red as it crosses its thresholds. */
export const LightOnANumber: Story = { args: { section: ALERTS_SECTION, tab: VALUE_TAB, selectedId: 'low-fuel' } };

/** A label with an action is a button: no data, only an action, and always centred (widgets/label.md). */
export const LabelWithAction: Story = {
  args: { selectedId: 'lights' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('radiogroup', { name: 'Alignment' })).toBeNull();
  }
};

/** A label without an action is a caption, aligned as its author chooses (widgets/label.md). */
export const Caption: Story = {
  args: { selectedId: 'caption' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio', { name: 'Left' })).toBeChecked();
  }
};

/** A page button: a widget whose action shows a page (widgets/pressing.md). */
export const PageButton: Story = { args: { tab: ACTION_TAB, selectedId: 'to-combat' } };

/** A widget's action is a game action, or showing one of the profile's pages (ADR-0016). */
export const PickingAction: Story = {
  args: { tab: ACTION_TAB, selectedId: 'lights' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Action: Lights' }));
    await userEvent.click(await panel.findByRole('option', { name: /^Combat/ }));

    await expect(panel.getByRole('button', { name: 'Action: Show Combat' })).toBeInTheDocument();
  }
};

/**
 * A light given a page action while it has no data yet is lit by that page: it's on while the page
 * is shown, like a page button in a cockpit (widgets/pressing.md).
 */
export const PageActionLightsALight: Story = {
  tags: ['!dev'],
  args: { tab: ACTION_TAB, selectedId: 'new-light' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Action: No action' }));
    await userEvent.click(await panel.findByRole('option', { name: /^Combat/ }));

    await expect(panel.getByRole('button', { name: 'Action: Show Combat' })).toBeInTheDocument();
    await userEvent.click(panel.getByRole('tab', { name: 'Lit by' }));
    await expect(panel.getByRole('button', { name: 'Signal: Combat' })).toBeInTheDocument();
  }
};

/**
 * Just added from the library, it opens on Widget (builder/properties-panel.md); its Value tab is
 * marked, as it isn't connected to anything yet (builder/connecting-data.md).
 */
export const NotConnected: Story = {
  args: { selectedId: 'empty' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('tab', { name: 'Value, Not connected' })).toBeInTheDocument();
  }
};

/** A slot's tab, not connected yet: the Signal row says so in the critical colour (builder/connecting-data.md). */
export const NotConnectedValue: Story = { args: { tab: VALUE_TAB, selectedId: 'empty' } };

/** Each tab shows its own part: the widget, a slot's data, or the action (builder/properties-panel.md). */
export const SwitchingTabs: Story = {
  tags: ['!dev', '!visual'],
  args: { selectedId: 'gear' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await expect(panel.getByRole('button', { name: 'Type: Light' })).toBeInTheDocument();
    await userEvent.click(panel.getByRole('tab', { name: 'Lit by' }));
    await expect(panel.getByRole('button', { name: 'Signal: Landing gear down' })).toBeInTheDocument();
    await userEvent.click(panel.getByRole('tab', { name: 'Action' }));
    await expect(panel.getByRole('button', { name: 'Action: Landing gear' })).toBeInTheDocument();
  }
};

/** A tab the widget doesn't have, here a slot on a Label, which has none, opens Widget instead. */
export const TabItDoesNotHave: Story = {
  tags: ['!dev', '!visual'],
  args: { tab: VALUE_TAB, selectedId: 'caption' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('tab', { name: 'Widget' })).toHaveAttribute('aria-selected', 'true');
  }
};

/** Choosing a widget's data replaces the panel, with a way back (builder/panels-and-sheets.md). */
export const PickingData: Story = {
  args: { tab: VALUE_TAB, selectedId: 'fuel' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Signal: Hydrogen fuel' }));

    await expect(await within(canvasElement).findByRole('option', { name: /^Speed/ })).toBeInTheDocument();
    await expect(within(canvasElement).queryByRole('option', { name: /^Landing gear down/ })).not.toBeInTheDocument();
  }
};

/** A Light's data shows each number at its first alert level, lit, as an unlit Light shows nothing. */
export const PickingDataForALight: Story = {
  tags: ['!dev'],
  args: { tab: VALUE_TAB, selectedId: 'low-fuel' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Signal: Hydrogen fuel' }));

    await expect(await within(canvasElement).findByRole('option', { name: /^G-force/ })).toBeInTheDocument();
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

/** Changing to a type that can't keep everything asks first, and says what would go (builder/properties-panel.md). */
export const SwapAsksFirst: Story = {
  args: { selectedId: 'gear' },
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Type: Light' }));
    await userEvent.click(await within(canvasElement).findByRole('option', { name: /^Bar/ }));

    await expect(await screen.findByRole('alertdialog', { name: 'Change to Bar?' })).toBeInTheDocument();
    await expect(screen.getByText('Lit by: Landing gear down')).toBeInTheDocument();
  }
};

/** Picking data copies the signal's default thresholds (builder/connecting-data.md). */
export const PickingDataCopiesDefaults: Story = {
  tags: ['!dev', '!visual'],
  args: { section: ALERTS_SECTION, tab: VALUE_TAB, selectedId: 'empty' },
  play: async ({ canvasElement, userEvent }) => {
    const panel = within(canvasElement);

    await userEvent.click(panel.getByRole('button', { name: 'Signal: Not connected' }));
    await userEvent.click(await panel.findByRole('option', { name: /^G-force/ }));

    for (const side of ['When low', 'When high']) {
      const group = within(panel.getByRole('group', { name: side }));

      await expect(group.getByRole('switch', { name: 'Warning' })).toHaveAttribute('aria-checked', 'true');
      await expect(group.getByRole('switch', { name: 'Critical' })).toHaveAttribute('aria-checked', 'true');
    }
  }
};

/**
 * Each level is switched on and off by itself. Off, it's greyed out but shows where it would start;
 * switched off again, it keeps the value it was given (builder/connecting-data.md).
 */
export const SwitchingALevel: Story = {
  tags: ['!dev', '!visual'],
  args: { section: ALERTS_SECTION, tab: VALUE_TAB, selectedId: 'speed' },
  play: async ({ canvasElement, userEvent }) => {
    const high = within(within(canvasElement).getByRole('group', { name: 'When high' }));
    const critical = high.getByRole('textbox', { name: 'Critical' });

    await expect(critical).toBeDisabled();
    await expect(critical).toHaveValue('1,260');
    await userEvent.click(high.getByRole('switch', { name: 'Critical' }));
    await expect(critical).toBeEnabled();
    await expect(high.getByRole('textbox', { name: 'Warning' })).toBeDisabled();
    await userEvent.clear(critical);
    await userEvent.type(critical, '1300');
    await userEvent.tab();
    await userEvent.click(high.getByRole('switch', { name: 'Critical' }));
    await expect(critical).toBeDisabled();
    await expect(critical).toHaveValue('1,300');
    await userEvent.click(high.getByRole('switch', { name: 'Critical' }));
    await expect(critical).toHaveValue('1,300');
  }
};

/**
 * A light that only turns red: its warning is switched off but keeps the 30 % it was set to
 * (builder/connecting-data.md).
 */
export const AlertSwitchedOff: Story = {
  args: { section: ALERTS_SECTION, tab: VALUE_TAB, selectedId: 'fuel-critical' }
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
