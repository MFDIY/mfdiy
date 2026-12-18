/** The properties panel's first tab: the widget as a thing on the page, and where it is. */
export const WIDGET_TAB = 'widget';

/** The tab of a widget's action. */
export const ACTION_TAB = 'action';

/**
 * The tab of one of a widget's inputs, named after its slot in the manifest, never after the signal
 * in it: the slot says where in the widget a signal goes, is there before anything is connected, and
 * doesn't change with the signal.
 */
export const inputTab = (input: string) => `input:${input}`;

/** A slot's sections: its alerts, its history and its steady numbers, all closed at first. */
export const ALERTS_SECTION = 'alerts';

export const HISTORY_SECTION = 'history';

export const STEADY_SECTION = 'steady';
