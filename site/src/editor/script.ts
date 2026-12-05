import { byText, wait, waitFor, type PretendPointer } from './pretend.js';

export type ScriptContext = {
  pointer: PretendPointer;
  /** Empties the page again, for the next turn. */
  reset: () => void;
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

/**
 * One turn of the editor on the landing page: a Readout dragged onto an empty page and connected
 * to Speed, which comes alive, then held for a while. Rough first pass, to be designed with the
 * maintainer.
 */
export async function playScript(context: ScriptContext) {
  const { pointer, reset, signal, stage } = context;

  reset();
  pointer.place(cellCentre(stage, 6, 4));
  await wait(1200, signal);
  await dragIn(context, 'Readout', 1, 1);
  await resizeTo(context, 5, 3);
  await connect(context, 'Value', 'speed', 'Speed');
  await pointer.moveTo(cellCentre(stage, 8, 5), 800, signal);
  await wait(5000, signal);
}
