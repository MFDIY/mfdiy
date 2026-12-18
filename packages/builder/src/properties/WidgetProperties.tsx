import type { PickItem } from './PickList.js';
import type { Merge } from './fields.js';
import type { Catalogue } from '../palette/choices.js';
import type { Area, Layout, Page, TokenValues, WidgetInstance } from '@mfdiy/schema';

import { acceptsSignal, widgetManifests, type OptionSpec, type WidgetManifest } from '@mfdiy/instruments';
import { duplicateWidget, gameActionOf, pageActionOf, pageSignalId, removeWidget } from '@mfdiy/schema';
import {
  Box,
  Button,
  Columns,
  Dialog,
  Group,
  IconButton,
  NumberField,
  PanelTask,
  SegmentedControl,
  Stack,
  Sticky,
  Switch,
  Tabs,
  Text,
  TextField,
  usePanelForm,
  type PanelTaskContent
} from '@mfdiy/ui/components';
import { useMemo, useState } from 'react';

import { WidgetPreview } from '../palette/WidgetPreview.js';

import { InputFields } from './InputFields.js';
import { PickList } from './PickList.js';
import { placeWidget, swapType, updateWidget, withAction, withBinding, withOption, type TypeSwap } from './editing.js';
import { OpensRow, Typing, useTyping } from './fields.js';
import { defaultBinding } from './inputs.js';
import { ACTION_TAB, inputTab, WIDGET_TAB } from './tabs.js';
import { widgetTitle, type PageChoice } from './title.js';

export type WidgetPropertiesProps = {
  catalogue: Catalogue;
  documentTokens: TokenValues | undefined;
  layout: Layout;
  manifest: WidgetManifest;
  onChange: (page: Page, merge?: string) => void;
  /** Fires with a slot's section opened or closed; see `section`. */
  onSectionChange: (section: string | null) => void;
  onSelect: (id: string | null) => void;
  /** Fires with the tab picked, which the editor keeps across selections. */
  onTabChange: (tab: string) => void;
  page: Page;
  /** The profile's pages, which a page button can show. */
  pages: readonly PageChoice[];
  /** A slot's open section, which the editor keeps across selections, as the tab. */
  section: string | null;
  /** The open tab; one the widget doesn't have opens Widget instead. */
  tab: string;
  widget: WidgetInstance;
};

/** A side task that replaces the properties for a moment. */
type Picking = { kind: 'action' } | { kind: 'signal'; input: string } | { kind: 'type' };

const manifests = Object.values(widgetManifests).sort((a, b) => a.label.localeCompare(b.label));

const NO_ACTION = 'none';

const PAGE_PREFIX = 'page:';

/**
 * The properties of one widget (ADR-0028), generated from its manifest. Duplicate and Remove sit by
 * its name, next to what they act on; in a sheet, whose header names the widget, they're buttons with
 * text on the first row. Tabs that stick while the fields scroll, so the panel is never one long
 * column: Widget, with Place last as the way to edit without dragging; one per slot, named after the
 * slot; and Action, one optional field, as a widget takes at most one action (ADR-0040). Key it by
 * the widget's id.
 */
export function WidgetProperties({
  catalogue,
  documentTokens,
  layout,
  manifest,
  onChange,
  onSectionChange,
  onSelect,
  onTabChange,
  page,
  pages,
  section,
  tab,
  widget
}: WidgetPropertiesProps) {
  const [picking, setPicking] = useState<Picking | null>(null);
  const [swap, setSwap] = useState<TypeSwap | null>(null);
  const area = layout.areas[widget.id];
  const typing = useTyping(widget.id, area);
  const title = widgetTitle(widget, catalogue, pages);
  const sidebar = usePanelForm() === 'sidebars';
  const tokens = { documentTokens, pageTokens: page.tokens };

  function change(next: (current: WidgetInstance) => WidgetInstance, merge?: string) {
    onChange(updateWidget(page, widget.id, next), merge);
  }

  function duplicate() {
    const copy = duplicateWidget(page, layout, widget.id);

    onChange(copy.page);
    onSelect(copy.id);
  }

  function remove() {
    onChange(removeWidget(page, widget.id));
    onSelect(null);
  }

  function pickType(type: string) {
    const to = widgetManifests[type];

    setPicking(null);

    if (!to || to.type === widget.type) {
      return;
    }

    const next = swapType(widget, manifest, to, catalogue);

    if (next.lost.length > 0) {
      setSwap(next);
    } else {
      change(() => next.widget);
    }
  }

  function pickSignal(input: string, id: string) {
    const signal = catalogue.signals.find(candidate => candidate.id === id);

    setPicking(null);

    if (signal && widget.bindings?.[input]?.signal !== id) {
      change(current => withBinding(current, input, defaultBinding(signal, manifest.inputs[input]?.historyDefault)));
    }
  }

  function pickAction(id: string) {
    const target = id.startsWith(PAGE_PREFIX) ? id.slice(PAGE_PREFIX.length) : undefined;
    const lit = Object.entries(manifest.inputs).find(([, spec]) => spec.pageShown)?.[0];

    setPicking(null);
    change(current => {
      const next = withAction(current, id === NO_ACTION ? undefined : target === undefined ? id : { page: target });

      return target !== undefined && lit !== undefined && !current.bindings
        ? withBinding(next, lit, { signal: pageSignalId(target) })
        : next;
    });
  }

  function pickTask(current: Picking): PanelTaskContent {
    if (current.kind === 'type') {
      const shown = catalogue.signals.find(
        candidate => candidate.id === Object.values(widget.bindings ?? {})[0]?.signal
      );
      const items = manifests.map((candidate): PickItem => {
        const { lost } = swapType(widget, manifest, candidate, catalogue);
        const fits = shown && Object.values(candidate.inputs).some(spec => acceptsSignal(spec, shown));

        return {
          id: candidate.type,
          label: candidate.label,
          description:
            candidate.type === widget.type ? 'Current' : lost.length > 0 ? `Drops ${lost.join(', ')}` : undefined,
          preview: (
            <WidgetPreview
              {...tokens}
              label={fits ? shown.label : undefined}
              manifest={candidate}
              signal={fits ? shown : undefined}
            />
          )
        };
      });

      return {
        title: 'Type',
        content: (
          <PickList
            back={title}
            emptyText='No widgets.'
            items={items}
            label='Widget type'
            onBack={() => setPicking(null)}
            onPick={pickType}
          />
        )
      };
    }

    if (current.kind === 'signal') {
      const spec = manifest.inputs[current.input];
      const items = catalogue.signals
        .filter(signal => spec !== undefined && acceptsSignal(spec, signal))
        .map((signal): PickItem => ({
          id: signal.id,
          label: signal.label,
          group: signal.group,
          preview: <WidgetPreview {...tokens} label={signal.label} manifest={manifest} signal={signal} />
        }));
      const input = current.input;

      return {
        title: spec?.label ?? 'Data',
        content: (
          <PickList
            back={title}
            emptyText='Nothing to connect this to. Is the bridge running?'
            items={items}
            label={spec?.label ?? 'Data'}
            onBack={() => setPicking(null)}
            onPick={id => pickSignal(input, id)}
          />
        )
      };
    }

    const shows = Object.keys(manifest.inputs).length > 0 ? 'Only shows its data' : 'Only shows its text';
    const items: PickItem[] = [
      { id: NO_ACTION, label: 'No action', description: shows },
      ...pages.map(({ id, name }) => ({
        id: `${PAGE_PREFIX}${id}`,
        label: name,
        group: 'Show page',
        description: id === page.id ? 'This page' : undefined
      })),
      ...catalogue.actions.map(({ id, label, group }) => ({ id, label, group }))
    ];

    return {
      title: 'Action',
      content: (
        <PickList
          back={title}
          emptyText='No actions to trigger. Is the bridge running?'
          items={items}
          label='Action'
          onBack={() => setPicking(null)}
          onPick={pickAction}
        />
      )
    };
  }

  const inputs = Object.entries(manifest.inputs);
  const bindings = widget.bindings;
  const tabs = useMemo(
    () => [
      { label: 'Widget', value: WIDGET_TAB },
      ...Object.entries(manifest.inputs).map(([name, spec]) => ({
        label: spec.label,
        mark: spec.required && bindings?.[name] === undefined ? 'Not connected' : undefined,
        value: inputTab(name)
      })),
      ...(manifest.actionable ? [{ label: 'Action', value: ACTION_TAB }] : [])
    ],
    [bindings, manifest]
  );
  const shownTab = tabs.some(candidate => candidate.value === tab) ? tab : WIDGET_TAB;
  const shownInput = inputs.find(([name]) => inputTab(name) === shownTab);
  const options = Object.entries(manifest.options).filter(([, spec]) => !(spec.withoutAction && widget.action));
  const action = catalogue.actions.find(candidate => candidate.id === gameActionOf(widget));
  const shownPageId = pageActionOf(widget);
  const shownPage = pages.find(candidate => candidate.id === shownPageId);
  const actionText =
    shownPageId === undefined
      ? (action?.label ?? gameActionOf(widget))
      : shownPage
        ? `Show ${shownPage.name}`
        : 'Show a deleted page';
  const defaultLabel =
    catalogue.signals.find(candidate => candidate.id === Object.values(widget.bindings ?? {})[0]?.signal)?.label ??
    action?.label ??
    shownPage?.name ??
    manifest.label;

  function optionField(key: string, spec: OptionSpec, merge: Merge) {
    const value = widget.options?.[key] ?? spec.default;

    switch (spec.type) {
      case 'boolean':
        return (
          <Switch
            checked={value === true}
            description={spec.description}
            key={key}
            label={spec.label}
            onChange={checked => change(current => withOption(current, key, checked))}
          />
        );
      case 'number':
        return (
          <Typing key={key} onBlur={typing.onBlur}>
            <NumberField
              description={spec.description}
              label={spec.label}
              max={spec.max}
              min={spec.min}
              onChange={next => change(current => withOption(current, key, next ?? undefined), merge(key))}
              value={typeof value === 'number' ? value : null}
            />
          </Typing>
        );
      case 'choice':
        return (
          <SegmentedControl
            description={spec.description}
            items={spec.choices}
            key={key}
            label={spec.label}
            onChange={next => change(current => withOption(current, key, next === spec.default ? undefined : next))}
            value={typeof value === 'string' ? value : spec.default}
          />
        );
      case 'string':
        return (
          <Typing key={key} onBlur={typing.onBlur}>
            <TextField
              clearable
              description={spec.description}
              label={spec.label}
              maxLength={64}
              onChange={next => change(current => withOption(current, key, next || undefined), merge(key))}
              placeholder={key === 'label' ? defaultLabel : undefined}
              value={typeof value === 'string' ? value : ''}
            />
          </Typing>
        );
    }
  }

  function placeField(field: keyof Area, label: string) {
    return (
      <Typing onBlur={typing.onBlur}>
        <NumberField
          label={label}
          max={field === 'column' || field === 'columnSpan' ? layout.grid.columns : layout.grid.rows}
          min={1}
          onChange={value => {
            const base = typing.base();

            if (value !== null && base) {
              onChange(placeWidget(page, layout, widget.id, { ...base, [field]: value }), typing.merge(field));
            }
          }}
          value={area?.[field] ?? null}
        />
      </Typing>
    );
  }

  return (
    <PanelTask onClose={() => setPicking(null)} task={picking ? pickTask(picking) : null}>
      <Box>
        <Box flexShrink='0' paddingBottom='4x'>
          {sidebar ? (
            <Box alignItems='center' display='flex' gap='2x' height='control'>
              <Box flexGrow='1' minWidth='none'>
                <Text tagName='h2' truncate variant='heading'>
                  {title}
                </Text>
              </Box>
              <IconButton icon='content_copy' label='Duplicate' onClick={duplicate} />
              <IconButton icon='delete' label='Remove' onClick={remove} />
            </Box>
          ) : (
            <Columns spacing='3x'>
              <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
                <Button icon='content_copy' onClick={duplicate} width='full'>
                  Duplicate
                </Button>
              </Box>
              <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
                <Button icon='delete' onClick={remove} width='full'>
                  Remove
                </Button>
              </Box>
            </Columns>
          )}
        </Box>
        <Sticky>
          <Tabs items={tabs} label='Properties' onValueChange={onTabChange} underline value={shownTab} />
        </Sticky>
        <Box paddingTop='4x'>
          {shownTab === WIDGET_TAB ? (
            <Stack spacing='5x'>
              <Stack spacing='4x'>
                {options.filter(([key]) => key === 'label').map(([key, spec]) => optionField(key, spec, typing.merge))}
                <OpensRow
                  empty={widget.type}
                  label='Type'
                  onOpen={() => setPicking({ kind: 'type' })}
                  value={manifest.label}
                />
                {options.filter(([key]) => key !== 'label').map(([key, spec]) => optionField(key, spec, typing.merge))}
              </Stack>
              {area ? (
                <Group title='Place'>
                  <Stack spacing='4x'>
                    <Columns spacing='3x'>
                      <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
                        {placeField('column', 'Column')}
                      </Box>
                      <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
                        {placeField('row', 'Row')}
                      </Box>
                    </Columns>
                    <Columns spacing='3x'>
                      <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
                        {placeField('columnSpan', 'Width')}
                      </Box>
                      <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
                        {placeField('rowSpan', 'Height')}
                      </Box>
                    </Columns>
                  </Stack>
                </Group>
              ) : null}
            </Stack>
          ) : shownInput ? (
            <InputFields
              binding={widget.bindings?.[shownInput[0]]}
              history={shownInput[1].history}
              historyDefault={shownInput[1].historyDefault}
              input={shownInput[0]}
              key={shownInput[0]}
              merge={typing.merge}
              onBlur={typing.onBlur}
              onChange={(next, merge) => change(current => withBinding(current, shownInput[0], next), merge)}
              onPick={() => setPicking({ kind: 'signal', input: shownInput[0] })}
              onSectionChange={onSectionChange}
              required={shownInput[1].required}
              section={section}
              signal={catalogue.signals.find(candidate => candidate.id === widget.bindings?.[shownInput[0]]?.signal)}
            />
          ) : (
            <OpensRow
              description='Pressing it triggers this.'
              empty='No action'
              label='Action'
              onOpen={() => setPicking({ kind: 'action' })}
              value={actionText}
            />
          )}
        </Box>
        {swap ? (
          <Dialog
            actions={
              <>
                <Button
                  onClick={() => {
                    change(() => swap.widget);
                    setSwap(null);
                  }}
                  variant='primary'
                >
                  Change to {widgetManifests[swap.widget.type]?.label}
                </Button>
                <Button onClick={() => setSwap(null)}>Cancel</Button>
              </>
            }
            onClose={() => setSwap(null)}
            title={`Change to ${widgetManifests[swap.widget.type]?.label ?? swap.widget.type}?`}
          >
            <Stack spacing='3x'>
              <Text variant='body'>It can&apos;t keep:</Text>
              {swap.lost.map(lost => (
                <Text key={lost} variant='body'>
                  {lost}
                </Text>
              ))}
              <Text color='text.dim' variant='body'>
                Undo brings it back.
              </Text>
            </Stack>
          </Dialog>
        ) : null}
      </Box>
    </PanelTask>
  );
}
