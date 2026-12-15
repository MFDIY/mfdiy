/**
 * The properties panel's first tab: the widget as a thing on the page, and where it is
 * (builder/properties-panel.md).
 */
export const WIDGET_TAB = 'widget';

/** The tab of a widget's action (builder/properties-panel.md). */
export const ACTION_TAB = 'action';

/** The tab of one of a widget's inputs, named after its slot in the manifest (builder/connecting-data.md). */
export const inputTab = (input: string) => `input:${input}`;

/**
 * A slot's sections (builder/connecting-data.md): its alerts, its history and its steady numbers, all
 * closed at first.
 */
export const ALERTS_SECTION = 'alerts';

export const HISTORY_SECTION = 'history';

export const STEADY_SECTION = 'steady';
