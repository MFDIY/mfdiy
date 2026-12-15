import type { Catalogue } from '../palette/choices.js';
import type { MfdDocument, Page, SharedSubgrid, WidgetInstance } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { resolveInput, themeOptions, widgetManifests } from '@mfdiy/instruments';
import { addWidget, createBlankDocument } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useState } from 'react';
import { expect, screen, waitFor, within } from 'storybook/test';

import { usesCommandKey } from '../keys.js';

import { ProfileEditor } from './ProfileEditor.js';
import { startProfileHistory, type ProfileHistory } from './history.js';

const catalogue: Catalogue = {
  signals: [
    { id: 'speed', label: 'Speed', group: 'Flight', kind: 'number', min: 0, max: 1200, unit: 'm/s' },
    { id: 'fuel', label: 'Fuel', group: 'Vehicle', kind: 'number', min: 0, max: 100, unit: '%' },
    { id: 'gear', label: 'Gear', group: 'Vehicle', kind: 'boolean' }
  ],
  actions: [{ id: 'gear-toggle', label: 'Landing gear', group: 'Vehicle', holdable: false }]
};

function renderWidget(widget: WidgetInstance) {
  const manifest = widgetManifests[widget.type];
  const binding = widget.bindings?.['value'];
  const signal = catalogue.signals.find(candidate => candidate.id === binding?.signal);

  return manifest ? (
    <manifest.Component
      action={undefined}
      inputs={signal ? { value: resolveInput(signal, signal.kind === 'boolean' ? true : 64, binding) } : {}}
      options={Object.fromEntries(
        Object.entries(manifest.options).map(([key, spec]) => [key, widget.options?.[key] ?? spec.default])
      )}
    />
  ) : null;
}

const blank = createBlankDocument('Fighter', 'demo');
const [blankPage] = blank.pages as [Page];
const [blankLayout] = blankPage.layouts;

/** A page with a fuel bar on it. */
const flight: Page = {
  ...(blankLayout
    ? addWidget(
        blankPage,
        blankLayout,
        { id: 'fuel', type: 'bar', bindings: { value: { signal: 'fuel' } } },
        { column: 3, row: 3, columnSpan: 8, rowSpan: 4 }
      )
    : blankPage),
  name: 'Flight'
};

/** A strip along the bottom with a key for each page, as starter profiles have (builder/shared-subgrids.md). */
const keys: SharedSubgrid = {
  areas: {
    'show-flight': { column: 1, row: 1, columnSpan: 4, rowSpan: 2 },
    'show-combat': { column: 5, row: 1, columnSpan: 4, rowSpan: 2 }
  },
  grid: { columns: 24, rows: 2 },
  id: 'subgrid-1',
  place: { area: { column: 1, row: 14, columnSpan: 24, rowSpan: 2 }, grid: { columns: 24, rows: 15 } },
  widgets: [
    { id: 'show-flight', type: 'label', options: { label: 'Flight' }, action: { page: flight.id } },
    { id: 'show-combat', type: 'label', options: { label: 'Combat' }, action: { page: 'combat' } }
  ]
};

/** Two pages, and the keys that show them. */
const fighter: MfdDocument = {
  ...blank,
  pages: [flight, { ...blankPage, id: 'combat', name: 'Combat' }],
  subgrids: [keys]
};

type DemoProps = {
  catalogue: Catalogue;
  /** Kept somewhere, so there's a Save, lit once anything has changed. */
  savable?: boolean | undefined;
  themeName: string;
};

function Demo({ catalogue, savable = false, themeName }: DemoProps) {
  const profileTheme = themeOptions.find(option => option.theme.name === themeName)?.id;
  const [history, setHistory] = useState<ProfileHistory>(() =>
    startProfileHistory({ document: fighter, themes: profileTheme ? { profile: profileTheme } : undefined })
  );
  const [pageId, setPageId] = useState(flight.id);

  return (
    <Box backgroundColor='surface' height='viewport'>
      <ProfileEditor
        catalogue={catalogue}
        dirty={savable && history.past.length > 0}
        exitLabel='Back to Fighter'
        history={history}
        onExit={() => undefined}
        onHistoryChange={setHistory}
        onPageChange={setPageId}
        onSave={savable ? () => undefined : undefined}
        pageId={pageId}
        renderWidget={renderWidget}
      />
    </Box>
  );
}

const meta = {
  title: 'Builder/ProfileEditor',
  args: { catalogue, savable: false },
  argTypes: { catalogue: { control: false } },
  render: (args, context) => <Demo {...args} themeName={String(context.globals['theme'] ?? '')} />
} satisfies Meta<Omit<DemoProps, 'themeName'>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A profile of two pages and a strip of keys that shows them, as the landing page's trial has. */
export const Default: Story = {};

/** Where the profile is kept, as in the app: Save lights up once anything has changed. */
export const Savable: Story = { args: { savable: true } };

/**
 * On a phone, undo and redo are in ☰, so the page tabs have the row, and the properties are a sheet
 * (builder/profile-editor.md).
 */
export const Phone: Story = { globals: { viewport: { value: 'mobile2', isRotated: false } } };

/** "+" adds a page and shows it; Undo takes it away again and shows the page it was on. */
export const AddingAPageAndUndoing: Story = {
  tags: ['!dev', '!visual'],
  play: async ({ canvasElement, userEvent }) => {
    const editor = within(canvasElement);

    await userEvent.click(editor.getByRole('button', { name: 'Add a page' }));
    await expect(editor.getByRole('tab', { name: /^Page 3/ })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(editor.getByRole('button', { name: 'Undo' }));
    await expect(editor.queryByRole('tab', { name: /^Page 3/ })).not.toBeInTheDocument();

    await userEvent.click(editor.getByRole('button', { name: 'Redo' }));
    await expect(editor.getByRole('tab', { name: /^Page 3/ })).toHaveAttribute('aria-selected', 'true');
  }
};

/**
 * Deleting a page asks nothing first: a toast offers Undo, which brings it back and shows it
 * (builder/profile-editor.md).
 */
export const DeletingAPageAndUndoing: Story = {
  tags: ['!dev', '!visual'],
  play: async ({ canvasElement, userEvent }) => {
    const editor = within(canvasElement);

    await userEvent.click(editor.getByRole('tab', { name: 'Combat' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    await expect(editor.queryByRole('tab', { name: 'Combat' })).not.toBeInTheDocument();

    await screen.findByText('“Combat” deleted');

    const [toastUndo] = screen.getAllByRole('button', { name: 'Undo' }).filter(button => !button.closest('header'));

    await userEvent.click(toastUndo!);
    await waitFor(() => expect(editor.getByRole('tab', { name: 'Combat' })).toHaveAttribute('aria-selected', 'true'));
  }
};

/** A duplicate is shown with its name ready to rename (builder/properties-panel.md). */
export const DuplicatingAPage: Story = {
  tags: ['!dev', '!visual'],
  play: async ({ canvasElement, userEvent }) => {
    const editor = within(canvasElement);

    await userEvent.click(await screen.findByRole('button', { name: 'Duplicate' }));
    await expect(editor.getByRole('tab', { name: /^Flight \(/ })).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus());
  }
};

/** Presses the platform's shortcut for a key, Ctrl or ⌘ with it, and Shift too if asked. */
function shortcut(key: string, shift = false) {
  const modifier = usesCommandKey ? 'Meta' : 'Control';

  return shift ? `{${modifier}>}{Shift>}${key}{/Shift}{/${modifier}}` : `{${modifier}>}${key}{/${modifier}}`;
}

/**
 * Ctrl/⌘+Z undoes and Shift+Ctrl/⌘+Z redoes, as in the theme editor (themes/theme-library.md). In a
 * text field they undo the typing instead, and the profile's history is left alone.
 */
export const UndoingWithTheKeyboard: Story = {
  tags: ['!dev', '!visual'],
  play: async ({ canvasElement, userEvent }) => {
    const editor = within(canvasElement);

    await userEvent.click(editor.getByRole('button', { name: 'Add a page' }));
    await userEvent.keyboard(shortcut('z'));
    await expect(editor.queryByRole('tab', { name: /^Page 3/ })).not.toBeInTheDocument();
    await expect(editor.getByRole('tab', { name: 'Flight' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard(shortcut('z', true));
    await expect(editor.getByRole('tab', { name: /^Page 3/ })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(screen.getByRole('textbox', { name: 'Name' }));
    await userEvent.keyboard(shortcut('z'));
    await expect(editor.getAllByRole('tab')).toHaveLength(3);
  }
};
