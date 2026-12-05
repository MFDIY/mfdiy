import { byText, centreOf, wait, waitFor, type PretendPointer } from './pretend.js';

export type ScriptContext = {
  pointer: PretendPointer;
  signal: AbortSignal;
  stage: HTMLElement;
};

/** How fast the script plays: every glide and pause is this share of its written length. */
export const TEMPO = 1.0;

/** How long the pointer rests on a control before pressing it, so the eye can follow it there. */
const DWELL = 225;

/** How long a change in the properties is left to be seen before the next. */
const SETTLE = 800;

/** The page's grid size, to aim at its cells. */
const COLUMNS = 10;
const ROWS = 6;

function pause(ms: number, signal: AbortSignal) {
  return wait(ms * TEMPO, signal);
}

function cellCentre(stage: HTMLElement, column: number, row: number) {
  const grid = stage.querySelector('[data-canvas="grid"]')!.getBoundingClientRect();

  return {
    x: grid.left + ((column - 0.5) * grid.width) / COLUMNS,
    y: grid.top + ((row - 0.5) * grid.height) / ROWS
  };
}

/**
 * The smallest part of the properties around a field's label that holds the control wanted, e.g.
 * its Increase button or its switch. `within` narrows it to a group, such as "When low".
 */
function control(stage: HTMLElement, label: string, selector: string, within?: string): HTMLElement | null {
  const scope = within
    ? [...stage.querySelectorAll('fieldset')].find(
        group => group.querySelector('legend')?.textContent?.trim() === within
      )
    : stage;
  const named = [...(scope?.querySelectorAll('label') ?? [])].find(element => element.textContent?.trim() === label);

  for (let around = named?.parentElement; around && around !== stage; around = around.parentElement) {
    const found = around.querySelector<HTMLElement>(selector);

    if (found) {
      return found;
    }
  }

  return null;
}

/** Moves to something and clicks it. */
async function press({ pointer, signal }: ScriptContext, find: () => HTMLElement | null | undefined) {
  const element = await waitFor(find, signal);

  await pointer.moveToElement(element, 800, signal);
  await pause(DWELL, signal);
  await pointer.click(element, signal);
  await pause(SETTLE, signal);
}

/** Drags a widget type out of the library onto a cell, as a mouse would. */
async function dragIn({ pointer, signal, stage }: ScriptContext, type: string, column: number, row: number) {
  const item = await waitFor(() => byText(stage, '[role="option"]', type), signal);

  await pointer.moveToElement(item, 900, signal);
  await pause(200, signal);
  pointer.pressOn(item);
  await pointer.moveTo(cellCentre(stage, column, row), 1100, signal);
  await pause(250, signal);
  pointer.release();
  await pause(700, signal);
}

/** Drags the selected widget's bottom right corner to a cell. */
async function resizeTo({ pointer, signal, stage }: ScriptContext, column: number, row: number) {
  const handle = await waitFor(() => stage.querySelector('[data-column="1"][data-row="1"]'), signal);

  await pointer.moveToElement(handle, 600, signal);
  await pause(150, signal);
  pointer.pressOn(handle);
  await pointer.moveTo(cellCentre(stage, column, row), 900, signal);
  await pause(150, signal);
  pointer.release();
  await pause(500, signal);
}

/** Opens a tab of the selected widget's properties: Widget, or a slot's. */
async function openTab(context: ScriptContext, name: string) {
  await press(context, () => byText(context.stage, '[role="tab"]', name));
}

/** Picks a signal for the open slot tab by searching for it. */
async function connect(context: ScriptContext, search: string, label: string) {
  const { pointer, signal, stage } = context;

  await press(context, () => byText(stage, 'button', 'Not connected'));

  const field = await waitFor(() => stage.querySelector<HTMLInputElement>('input[placeholder="Search"]'), signal);

  await pointer.moveToElement(field, 800, signal);
  await pause(DWELL, signal);
  await pointer.click(field, signal);
  await pointer.type(field, search, signal);
  await pause(SETTLE, signal);
  await press(
    context,
    () =>
      [...stage.querySelectorAll<HTMLElement>('[role="option"]')].find(
        element => element.querySelector('p, span')?.textContent?.trim() === label
      ) ?? byText(stage, '[role="option"]', label)
  );
}

/** Presses a number field's + a few times, e.g. Pad to digits. */
async function increase(context: ScriptContext, label: string, times: number) {
  const button = await waitFor(() => control(context.stage, label, 'button[aria-label="Increase"]'), context.signal);

  await context.pointer.moveToElement(button, 800, context.signal);
  await pause(DWELL, context.signal);

  for (let count = 0; count < times; count++) {
    await context.pointer.click(button, context.signal);
    await pause(450, context.signal);
  }

  await pause(SETTLE, context.signal);
}

/** Flips a switch: a field's own, e.g. Reversed, or one in a field's label row, e.g. an alert level's. */
async function toggle(context: ScriptContext, label: string, within?: string) {
  await press(context, () => control(context.stage, label, '[role="switch"]', within));
}

/** Opens a section of a slot tab, e.g. Alerts, unless it's open already: the open one carries over. */
async function openSection(context: ScriptContext, name: string) {
  const trigger = await waitFor(() => byText(context.stage, 'button[aria-expanded]', name), context.signal);

  if (trigger.getAttribute('aria-expanded') !== 'true') {
    await press(context, () => trigger);
  }
}

/** Types a number into a field and leaves it, as a player does. */
async function typeNumber(context: ScriptContext, label: string, value: string, within?: string) {
  const { pointer, signal, stage } = context;
  const input = await waitFor(() => control(stage, label, 'input', within) as HTMLInputElement | null, signal);

  await pointer.moveToElement(input, 800, signal);
  await pause(DWELL, signal);
  await pointer.click(input, signal);
  await pointer.type(input, value, signal);
  input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  await pause(SETTLE, signal);
}

/** Picks an option of a select, e.g. History; its list opens outside the stage, at the page's end. */
async function choose(context: ScriptContext, label: string, option: string) {
  await press(context, () => control(context.stage, label, '[role="combobox"]'));
  await press(context, () => byText(document, '[role="listbox"] [role="option"]', option));
}

/** The button that selects and moves a widget on the canvas, named by its type and signal, e.g. `Bar flight.boost`. */
function widgetButton(stage: HTMLElement, name: string) {
  return stage.querySelector<HTMLButtonElement>(`button[aria-label="${name}"][aria-pressed]`);
}

/** Drags a widget on the canvas by a number of cells. */
async function moveBy({ pointer, signal, stage }: ScriptContext, name: string, columns: number, rows: number) {
  const button = await waitFor(() => widgetButton(stage, name), signal);
  const grid = stage.querySelector('[data-canvas="grid"]')!.getBoundingClientRect();
  const from = centreOf(button);

  await pointer.moveTo(from, 800, signal);
  await pause(150, signal);
  pointer.pressOn(button);
  await pointer.moveTo(
    { x: from.x + (columns * grid.width) / COLUMNS, y: from.y + (rows * grid.height) / ROWS },
    1100,
    signal
  );
  await pause(150, signal);
  pointer.release();
  await pause(600, signal);
}

/**
 * Scrolls the properties until something is in view, as a player scrolls them, without moving the
 * page around the editor.
 */
async function reveal({ signal, stage }: ScriptContext, element: HTMLElement) {
  for (let box = element.parentElement; box && box !== stage; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box);

    if ((overflowY === 'auto' || overflowY === 'scroll') && box.scrollHeight > box.clientHeight) {
      const offset = element.getBoundingClientRect().top - box.getBoundingClientRect().top;

      box.scrollTo({ behavior: 'smooth', top: box.scrollTop + offset - box.clientHeight / 4 });
      await pause(900, signal);

      return;
    }
  }
}

/** A theme's card in a Theme field, named by its theme. */
function themeCard(stage: HTMLElement, name: string) {
  return [...stage.querySelectorAll<HTMLElement>('[role="radio"][aria-labelledby]')].find(
    radio => document.getElementById(radio.getAttribute('aria-labelledby')!)?.textContent?.trim() === name
  );
}

/** Opens the profile's properties from the label above the page, and picks a theme for every page. */
async function chooseTheme(context: ScriptContext, name: string) {
  const { stage, signal } = context;

  await press(context, () =>
    stage.querySelector<HTMLElement>('[data-canvas="label"] button, button[data-canvas="label"]')
  );

  const card = await waitFor(() => themeCard(stage, name), signal);

  await reveal(context, card);
  await press(context, () => card);
  await pause(1200, signal);
}

/** Selects a widget on the canvas. */
async function select(context: ScriptContext, name: string) {
  await press(context, () => widgetButton(context.stage, name));
}

/**
 * The editor on the landing page, played once (the maintainer, 2026-12-05): the hero's Flight page
 * rebuilt, a little at a time, from three widgets set up as the hero's are. A horizontal G-force
 * Bar where Speed will end up, with a decimal and warnings only; Boost under it, padded, critical
 * when low and without history; Speed dropped beside Boost, its bottom level with Boost's, padded
 * and with filled history. Moving G-force right lands it on Speed, so the editor marks the overlap
 * in red until Speed moves to the top left; then G-force turns upright, reversed, into its column.
 * Last, the profile's theme changes to Phosphor CRT.
 */
export async function playScript(context: ScriptContext) {
  const { pointer, signal, stage } = context;

  pointer.place(cellCentre(stage, 6, 4));
  await pause(800, signal);

  await dragIn(context, 'Bar', 1, 1);
  await resizeTo(context, 5, 3);
  await increase(context, 'Decimals', 1);
  await openTab(context, 'Value');
  await connect(context, 'g-force', 'G-force');
  await openSection(context, 'Alerts');
  await toggle(context, 'Critical', 'When high');
  await toggle(context, 'Critical', 'When low');

  await dragIn(context, 'Bar', 1, 4);
  await resizeTo(context, 5, 5);
  await increase(context, 'Pad to digits', 3);
  await openTab(context, 'Value');
  await connect(context, 'boost', 'Boost');
  await openSection(context, 'Alerts');
  await toggle(context, 'Critical', 'When low');
  await typeNumber(context, 'Critical', '20', 'When low');
  await openSection(context, 'History');
  await choose(context, 'History', 'Off');

  await dragIn(context, 'Readout', 6, 3);
  await resizeTo(context, 10, 5);
  await increase(context, 'Pad to digits', 4);
  await openTab(context, 'Value');
  await connect(context, 'speed', 'Speed');
  await openSection(context, 'History');
  await choose(context, 'History', '10 s');
  await toggle(context, 'Fill');

  await moveBy(context, 'Bar flight.g-force', 5, 0);
  await pause(900, signal);
  await moveBy(context, 'Readout flight.speed', -5, -2);
  await select(context, 'Bar flight.g-force');
  await openTab(context, 'Widget');
  await press(context, () => byText(stage, '[role="radio"]', 'Vertical'));
  await toggle(context, 'Reversed');
  await resizeTo(context, 6, 5);
  await chooseTheme(context, 'Phosphor CRT');
  await pointer.moveTo(cellCentre(stage, 8, 5), 800, signal);
}
