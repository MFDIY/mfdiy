import * as v from 'valibot';

import { validateLayout } from './layout.js';
import { IdSchema } from './signals.js';
import { TokenValuesSchema } from './tokens.js';

/**
 * An MFD document: what the builder edits and the display renders. This is a first draft; expect it
 * to grow (transforms, groups, the edge-button rail). Sizes and places are in cells and shares of the
 * page, never pixels, so a layout renders on any screen (ADR-0021).
 */
export const DOCUMENT_SCHEMA_VERSION = 3;

/** Placement on the page grid, in cells. Relative units only (ADR-0021). */
export const AreaSchema = v.object({
  column: v.pipe(v.number(), v.integer(), v.minValue(1)),
  row: v.pipe(v.number(), v.integer(), v.minValue(1)),
  columnSpan: v.pipe(v.number(), v.integer(), v.minValue(1)),
  rowSpan: v.pipe(v.number(), v.integer(), v.minValue(1))
});

export type Area = v.InferOutput<typeof AreaSchema>;

/** How far back a widget can show a number's history, in seconds: 10 s, 30 s, 1 min or 5 min. */
export const historyWindows = [10, 30, 60, 300] as const;

export type HistoryWindow = (typeof historyWindows)[number];

/**
 * A number's recent history, drawn under a widget's value: how far back, whether the area under its
 * line is filled, and the values at the bottom and top, each left out for the signal's own range.
 */
export const HistorySchema = v.pipe(
  v.object({
    /** Fills the area between the line and zero; left out, only the line. */
    fill: v.optional(v.boolean()),
    max: v.optional(v.number()),
    min: v.optional(v.number()),
    seconds: v.picklist(historyWindows)
  }),
  v.check(
    history => history.min === undefined || history.max === undefined || history.min < history.max,
    'The bottom of a history must be below its top.'
  )
);

export type History = v.InferOutput<typeof HistorySchema>;

/**
 * One alert level as the player set it: its value, kept while the level is switched off. The value is
 * in the signal's own unit, never a share of its range, so correcting a signal's range never changes
 * what an alert means.
 */
export const ThresholdSettingSchema = v.object({
  on: v.boolean(),
  value: v.number()
});

export type ThresholdSetting = v.InferOutput<typeof ThresholdSettingSchema>;

/** A side's two levels, each left out until it's first set. */
export const ThresholdSideSettingsSchema = v.object({
  critical: v.optional(ThresholdSettingSchema),
  warning: v.optional(ThresholdSettingSchema)
});

export type ThresholdSideSettings = v.InferOutput<typeof ThresholdSideSettingsSchema>;

/**
 * A binding's alerts (ADR-0029): when low and when high, each with a warning and a critical level
 * that are switched on and off separately. Only the levels that are on count; see `activeThresholds`.
 */
export const ThresholdSettingsSchema = v.object({
  high: v.optional(ThresholdSideSettingsSchema),
  low: v.optional(ThresholdSideSettingsSchema)
});

export type ThresholdSettings = v.InferOutput<typeof ThresholdSettingsSchema>;

/**
 * Connects a widget input to a signal, with its own thresholds (ADR-0029), steadying and history
 * (ADR-0019, ADR-0020).
 */
export const BindingSchema = v.object({
  /** The value's recent history under the widget's value; left out, off (ADR-0020). */
  history: v.optional(HistorySchema),
  /** How long a state is held after the value is back before it falls, in seconds. */
  holdSeconds: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(60))),
  signal: IdSchema,
  /**
   * Steady numbers: the furthest a number shown may be from the value, in the signal's unit; left
   * out, off (ADR-0019).
   */
  steadyUpTo: v.optional(v.pipe(v.number(), v.gtValue(0))),
  thresholds: v.optional(ThresholdSettingsSchema),
  /** Shows a new number at most this many times a second; left out, every value as it comes (ADR-0019). */
  updatesPerSecond: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(20)))
});

export type Binding = v.InferOutput<typeof BindingSchema>;

/** Shaped like a signal id, and short enough to be part of one: each page has a signal of its own (ADR-0017). */
export const PageIdSchema = v.pipe(IdSchema, v.maxLength(48));

export const WidgetActionSchema = v.union([IdSchema, v.object({ page: PageIdSchema })]);

export type WidgetActionRef = v.InferOutput<typeof WidgetActionSchema>;

export const WidgetInstanceSchema = v.object({
  id: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  /** Widget type from the manifest registry, e.g. `light`. */
  type: IdSchema,
  /** Static, non-bound options declared by the widget manifest (e.g. its label). */
  options: v.optional(v.record(v.string(), v.union([v.string(), v.number(), v.boolean()]))),
  bindings: v.optional(v.record(v.string(), BindingSchema)),
  /** What pressing the widget does: a game action, or showing a page (ADR-0016). */
  action: v.optional(WidgetActionSchema),
  /** Per-widget theme overrides. */
  tokens: v.optional(TokenValuesSchema)
});

export type WidgetInstance = v.InferOutput<typeof WidgetInstanceSchema>;

/** The game action a widget triggers, if that's what it does. */
export function gameActionOf(widget: WidgetInstance): string | undefined {
  return typeof widget.action === 'string' ? widget.action : undefined;
}

/** The page a page button shows, if that's what it does. */
export function pageActionOf(widget: WidgetInstance): string | undefined {
  return typeof widget.action === 'object' ? widget.action.page : undefined;
}

export const MAX_GRID_SIZE = 48;

export const GridSchema = v.object({
  columns: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(MAX_GRID_SIZE)),
  rows: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(MAX_GRID_SIZE))
});

export type Grid = v.InferOutput<typeof GridSchema>;

export const layoutOrientations = ['any', 'landscape', 'portrait'] as const;

export type LayoutOrientation = (typeof layoutOrientations)[number];

/**
 * Where a page's widgets sit for one screen orientation. Widgets themselves are shared between a
 * page's layouts; only their placement differs.
 */
export const LayoutSchema = v.object({
  orientation: v.picklist(layoutOrientations),
  grid: GridSchema,
  /** Area per widget id. */
  areas: v.record(v.string(), AreaSchema)
});

export type Layout = v.InferOutput<typeof LayoutSchema>;

export const MAX_PAGE_NAME_LENGTH = 32;

export const PageSchema = v.pipe(
  v.object({
    id: PageIdSchema,
    name: v.pipe(v.string(), v.minLength(1), v.maxLength(MAX_PAGE_NAME_LENGTH)),
    widgets: v.array(WidgetInstanceSchema),
    /** Version 1 uses exactly one layout; orientation variants come later. */
    layouts: v.pipe(v.array(LayoutSchema), v.minLength(1), v.maxLength(3)),
    /** Per-page theme overrides. */
    tokens: v.optional(TokenValuesSchema)
  }),
  v.check(
    page => new Set(page.widgets.map(widget => widget.id)).size === page.widgets.length,
    'Widget ids must be unique within a page.'
  ),
  v.check(
    page => new Set(page.layouts.map(layout => layout.orientation)).size === page.layouts.length,
    'A page can have at most one layout per orientation.'
  ),
  v.check(page => page.layouts.every(layout => validateLayout(layout, page.widgets).length === 0), 'Invalid layout.')
);

export type Page = v.InferOutput<typeof PageSchema>;

/** Where a shared subgrid sits: the cells it covered on the page it was placed on (ADR-0030). */
export const SubgridPlaceSchema = v.pipe(
  v.object({ area: AreaSchema, grid: GridSchema }),
  v.check(
    place =>
      validateLayout({ orientation: 'any', grid: place.grid, areas: { place: place.area } }, [{ id: 'place' }])
        .length === 0,
    'A shared subgrid must lie within the grid it was placed on.'
  )
);

export type SubgridPlace = v.InferOutput<typeof SubgridPlaceSchema>;

/** Placed once, shown on every page in the same place, above the page's widgets (ADR-0030). */
export const SharedSubgridSchema = v.pipe(
  v.object({
    /** Area per widget id, on its own grid. */
    areas: v.record(v.string(), AreaSchema),
    grid: GridSchema,
    id: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
    place: SubgridPlaceSchema,
    widgets: v.array(WidgetInstanceSchema)
  }),
  v.check(
    subgrid => new Set(subgrid.widgets.map(widget => widget.id)).size === subgrid.widgets.length,
    'Widget ids must be unique within a shared subgrid.'
  ),
  v.check(
    subgrid =>
      validateLayout({ orientation: 'any', grid: subgrid.grid, areas: subgrid.areas }, subgrid.widgets).length === 0,
    'Invalid layout.'
  )
);

export type SharedSubgrid = v.InferOutput<typeof SharedSubgridSchema>;

export const MAX_DOCUMENT_NAME_LENGTH = 64;

/**
 * The shape of the screen a profile is made for, as a ratio of width to height: 16:10, or
 * 1920:1080. Only the ratio matters (ADR-0023).
 */
export const ShapeSchema = v.object({
  height: v.pipe(v.number(), v.gtValue(0), v.maxValue(100_000)),
  width: v.pipe(v.number(), v.gtValue(0), v.maxValue(100_000))
});

export type Shape = v.InferOutput<typeof ShapeSchema>;

/** Close to most tablets: Android's 16:10, between it and an iPad's 4.3:3. */
export const DEFAULT_SHAPE: Shape = { height: 10, width: 16 };

export const screenFits = ['contain', 'stretch'] as const;

/**
 * What a display does on a screen of another shape: keep the profile's shape, with bars beside or
 * above it, or stretch the pages to fill the screen (ADR-0023).
 */
export type ScreenFit = (typeof screenFits)[number];

export const MfdDocumentSchema = v.object({
  schema: v.literal(DOCUMENT_SCHEMA_VERSION),
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(MAX_DOCUMENT_NAME_LENGTH)),
  /** What a display does on a screen of another shape (ADR-0023). */
  fit: v.optional(v.picklist(screenFits), 'contain'),
  /** The game whose signals and actions this document binds to. */
  game: IdSchema,
  pages: v.pipe(
    v.array(PageSchema),
    v.minLength(1),
    v.check(pages => new Set(pages.map(page => page.id)).size === pages.length, 'Page ids must be unique.')
  ),
  /** The shape the builder shows its pages in, and displays keep unless told to stretch (ADR-0023). */
  shape: v.optional(ShapeSchema, DEFAULT_SHAPE),
  /** Shown on every page, above its widgets; later ones on top (ADR-0030). */
  subgrids: v.optional(
    v.pipe(
      v.array(SharedSubgridSchema),
      v.check(
        subgrids => new Set(subgrids.map(subgrid => subgrid.id)).size === subgrids.length,
        'Shared subgrid ids must be unique.'
      )
    )
  ),
  /** Document-wide theme overrides. */
  tokens: v.optional(TokenValuesSchema)
});

export type MfdDocument = v.InferOutput<typeof MfdDocumentSchema>;
