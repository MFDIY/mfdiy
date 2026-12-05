import { byText, centreOf, wait, waitFor, type PretendPointer } from './pretend.js';

export type ScriptContext = {
  pointer: PretendPointer;
  signal: AbortSignal;
  stage: HTMLElement;
};

/** The page's grid size, to aim at its cells. */
const COLUMNS = 10;
const ROWS = 6;

function cellCentre(stage: HTMLElement, column: number, row: number) {
  const grid = stage.querySelector('[data-canvas="grid"]')!.getBoundingClientRect();

  return {
    x: grid.left + ((column - 0.5) * grid.width) / COLUMNS,
    y: grid.top + ((row - 0.5) * grid.height) / ROWS
  };
}

/** Drags a widget type out of the library onto a cell, as a mouse would. */
async function dragIn({ pointer, signal, stage }: ScriptContext, type: string, column: number, row: number) {
  const item = await waitFor(() => byText(stage, '[role="option"]', type), signal);

  await pointer.moveToElement(item, 900, signal);
  await wait(200, signal);
  pointer.pressOn(item);
  await pointer.moveTo(cellCentre(stage, column, row), 1100, signal);
  await wait(250, signal);
  pointer.release();
  await wait(800, signal);
}

/** Drags the selected widget's bottom right corner to a cell. */
async function resizeTo({ pointer, signal, stage }: ScriptContext, column: number, row: number) {
  const handle = await waitFor(() => stage.querySelector('[data-column="1"][data-row="1"]'), signal);

  await pointer.moveToElement(handle, 600, signal);
  await wait(150, signal);
  pointer.pressOn(handle);
  await pointer.moveTo(cellCentre(stage, column, row), 900, signal);
  await wait(150, signal);
  pointer.release();
  await wait(500, signal);
}

/** Opens a slot's tab, then picks its signal by searching for it. */
async function connect({ pointer, signal, stage }: ScriptContext, slot: string, search: string, label: string) {
  const tab = await waitFor(() => byText(stage, '[role="tab"]', slot), signal);

  await pointer.moveToElement(tab, 700, signal);
  await pointer.click(tab, signal);
  await wait(500, signal);

  const row = await waitFor(() => byText(stage, 'button', 'Not connected'), signal);

  await pointer.moveToElement(row, 600, signal);
  await pointer.click(row, signal);
  await wait(500, signal);

  const field = await waitFor(() => stage.querySelector<HTMLInputElement>('input[placeholder="Search"]'), signal);

  await pointer.moveToElement(field, 600, signal);
  await pointer.click(field, signal);
  await pointer.type(field, search, signal);
  await wait(300, signal);

  const option = await waitFor(
    () =>
      [...stage.querySelectorAll<HTMLElement>('[role="option"]')].find(
        element => element.querySelector('p, span')?.textContent?.trim() === label
      ) ?? byText(stage, '[role="option"]', label),
    signal
  );

  await pointer.moveToElement(option, 600, signal);
  await pointer.click(option, signal);
  await wait(600, signal);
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
  await wait(150, signal);
  pointer.pressOn(button);
  await pointer.moveTo(
    { x: from.x + (columns * grid.width) / COLUMNS, y: from.y + (rows * grid.height) / ROWS },
    1100,
    signal
  );
  await wait(150, signal);
  pointer.release();
  await wait(500, signal);
}

/** Selects a widget on the canvas. */
async function select({ pointer, signal, stage }: ScriptContext, name: string) {
  const button = await waitFor(() => widgetButton(stage, name), signal);

  await pointer.moveToElement(button, 700, signal);
  await pointer.click(button, signal);
  await wait(400, signal);
}

/** Picks one of a choice option's values on the Widget tab, e.g. a Bar's Orientation. */
async function choose({ pointer, signal, stage }: ScriptContext, value: string) {
  const tab = await waitFor(() => byText(stage, '[role="tab"]', 'Widget'), signal);

  await pointer.moveToElement(tab, 700, signal);
  await pointer.click(tab, signal);
  await wait(400, signal);

  const radio = await waitFor(() => byText(stage, '[role="radio"]', value), signal);

  await pointer.moveToElement(radio, 700, signal);
  await pointer.click(radio, signal);
  await wait(600, signal);
}

/**
 * The editor on the landing page, played once (the maintainer, 2026-12-05): the hero's Flight page
 * rebuilt, a little at a time, from three widgets. A horizontal G-force Bar where Speed will end
 * up, Boost under it, and Speed dropped bottom right; then G-force moves right and Speed to the top
 * left, and G-force turns upright and narrows into its column.
 */
export async function playScript(context: ScriptContext) {
  const { pointer, signal, stage } = context;

  pointer.place(cellCentre(stage, 6, 4));
  await wait(800, signal);
  await dragIn(context, 'Bar', 1, 1);
  await resizeTo(context, 5, 3);
  await connect(context, 'Value', 'g-force', 'G-force');
  await dragIn(context, 'Bar', 1, 4);
  await resizeTo(context, 5, 5);
  await connect(context, 'Value', 'boost', 'Boost');
  await dragIn(context, 'Readout', 6, 4);
  await resizeTo(context, 10, 6);
  await connect(context, 'Value', 'speed', 'Speed');
  await moveBy(context, 'Bar flight.g-force', 5, 0);
  await moveBy(context, 'Readout flight.speed', -5, -3);
  await select(context, 'Bar flight.g-force');
  await choose(context, 'Vertical');
  await resizeTo(context, 6, 5);
  await pointer.moveTo(cellCentre(stage, 8, 5), 800, signal);
}
