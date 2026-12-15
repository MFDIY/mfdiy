import { Marquee, type MarqueeProps } from './Marquee.js';
import * as styles from './shared.css.js';

type NameProps = Omit<MarqueeProps, 'children'> & {
  label: string;
};

/**
 * A value's name and unit on one line, in the look of a label; a name cut short scrolls once to
 * show the rest, its unit with it (`Marquee`, widgets/labels-and-legends.md). Takes the line's layout
 * as props.
 */
export function Name({ label, labelClassName, ...props }: NameProps) {
  return (
    <Marquee labelClassName={[styles.label, labelClassName]} {...props}>
      {label}
    </Marquee>
  );
}
