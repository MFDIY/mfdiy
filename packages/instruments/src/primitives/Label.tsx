import { Frame } from './Frame.js';
import * as styles from './Label.css.js';
import { Legend, type LegendAlign } from './Legend.js';

export type LabelProps = {
  /** Where the text sits; a Label with an action, a button, is always centred (widgets/label.md). */
  align?: LegendAlign | undefined;
  text: string;
};

/**
 * Static text (widgets/label.md). Given an action, it's a button with no state to show, in a Light's
 * box with its legend in the text colour, never lit; without one, a caption, the bare legend. A long
 * text goes on two lines, then shrinks until it fits (`Legend`).
 */
export function Label({ align = 'center', text }: LabelProps) {
  return (
    <Frame className={styles.label} display='flex'>
      <Legend align={align} text={text} />
    </Frame>
  );
}
