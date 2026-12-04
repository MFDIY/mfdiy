import type { Thresholds } from '@mfdiy/schema';
import type { ReactNode, RefObject } from 'react';

import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { vars } from '../theme/contract.css.js';
import { phosphor } from '../theme/themes.js';

import * as styles from './Bar.css.js';
import { Dashes, Digits, numberWidth, type ReadoutNumber } from './Digits.js';
import { Frame, type FrameTurn } from './Frame.js';
import { Name } from './Name.js';
import { BarScaleContext } from './RecentRange.js';
import { fitHorizontalBar, fitVerticalBar, type BarFit } from './barFit.js';
import { barScale, barSpan, barZones, type BarZone } from './barScale.js';
import { pageCell } from './shared.css.js';
import { useBlink } from './useBlink.js';

export const barOrientations = ['horizontal', 'vertical'] as const;

export type BarOrientation = (typeof barOrientations)[number];

/** Which way a turned bar's text reads (0018): from the bottom up, or from the top down. Temporary, to compare. */
export const barReadings = ['up', 'down'] as const;

export type BarReading = (typeof barReadings)[number];

export const barStates = ['normal', 'warning', 'critical'] as const;

export type BarState = (typeof barStates)[number];

export type BarProps = {
  /** How many characters the value is sized for, e.g. the most its signal can show. */
  characters?: number | undefined;
  /** How many of a number's places are decimals, so with no value yet those dashes are smaller too. */
  decimals?: number | undefined;
  /** Labels at the low and high ends of the scale, e.g. `0` and `100`, or `Empty` and `Full`. */
  ends?: readonly [low: string, high: string] | undefined;
  label: string;
  /** The value at the high end of the scale. */
  max: number;
  /** The value at the low end of the scale. */
  min: number;
  /** The value as shown, steadied and padded as its binding and options ask (0018), or `null`. */
  number: ReadoutNumber | null;
  orientation?: BarOrientation | undefined;
  /** Which way a narrow vertical bar's text reads once it turns (0018). Temporary, to compare. */
  reads?: BarReading | undefined;
  /** The value's recent history, on a rail beside the bar: a `RecentRange`, which takes the bar's scale (0018). */
  recent?: ReactNode | undefined;
  /** Fills from the top or the right, such as a value counting down; the scale runs the other way. */
  reversed?: boolean | undefined;
  /**
   * How many segments the bar shows, one per thing a counting signal counts, such as missiles (0018);
   * they only show while each is long enough to see at the bar's size.
   */
  segments?: number | undefined;
  state?: BarState | undefined;
  /** Shown as a band on a track of its own beside the bar, over each threshold's part of the scale. */
  thresholds?: Thresholds | undefined;
  unit?: string | undefined;
  /** The value, for the fill, or `null` with no value yet. */
  value: number | null;
};

/** The label and unit on the top line; apart from the value, so a new value doesn't redraw them. */
const Header = memo(function Header({ label, unit }: { label: string; unit: string | undefined }) {
  return (
    <Name
      alignItems='center'
      gap='1x'
      label={label}
      labelClassName={styles.label}
      unit={unit}
      unitClassName={styles.unit}
    />
  );
});

/** The end labels. */
const Ends = memo(function Ends({
  high,
  low,
  orientation
}: {
  /** The label at the end the bar fills towards: the top or the right. */
  high: string;
  /** The label at the end the bar fills from: the bottom or the left. */
  low: string;
  orientation: BarOrientation;
}) {
  return (
    <>
      <Box className={[styles.end, styles.high[orientation]]} tagName='span' whiteSpace='nowrap'>
        {high}
      </Box>
      <Box className={[styles.end, styles.low[orientation]]} tagName='span' whiteSpace='nowrap'>
        {low}
      </Box>
    </>
  );
});

/** The thresholds' band on its own track, over each threshold's part of the scale. */
const Band = memo(function Band({ orientation, zones }: { orientation: BarOrientation; zones: readonly BarZone[] }) {
  return (
    <Box className={[styles.track, styles.band[orientation]]} overflow='hidden' position='relative'>
      {zones.map(zone => (
        <Box
          className={[styles.threshold[orientation], styles.mark[zone.state]]}
          cssVariables={barSpan(zone.from, zone.to)}
          inset='none'
          key={`${zone.state}-${zone.from}`}
          position='absolute'
        />
      ))}
    </Box>
  );
});

/** Where each side's window touches the track: across it, and at the end it fills towards. */
const windowInsets = {
  vertical: { ahead: { insetX: 'none', top: 'none' }, behind: { bottom: 'none', insetX: 'none' } },
  horizontal: { ahead: { insetY: 'none', right: 'none' }, behind: { insetY: 'none', left: 'none' } }
} as const;

const across = { vertical: { insetX: 'none' }, horizontal: { insetY: 'none' } } as const;

/**
 * The fill on one side of zero, in a window that cuts it off at zero, so only its leading end is
 * rounded. Drawn on both sides, as either can hold the fill, and slid out of sight on the other.
 */
const FillSide = memo(function FillSide({
  orientation,
  side
}: {
  orientation: BarOrientation;
  side: 'ahead' | 'behind';
}) {
  return (
    <Box
      className={styles.windowPlace[orientation][side]}
      {...windowInsets[orientation][side]}
      overflow='hidden'
      position='absolute'
    >
      <Box
        className={[styles.fill, styles.fillPlace[orientation][side]]}
        {...(side === 'behind' ? windowInsets[orientation][side] : across[orientation])}
        position='absolute'
      />
    </Box>
  );
});

/** The value on drums, dashes without one, and on the top line its unit after it. */
function Value({
  className,
  decimals,
  number,
  size,
  unit
}: {
  className: string;
  decimals: number | undefined;
  number: ReadoutNumber | null;
  size: number;
  unit?: string | undefined;
}) {
  return (
    <Box
      className={className}
      cssVariables={assignInlineVars({ [styles.characters]: String(size) })}
      display='flex'
      flexShrink='0'
      gap='1x'
      justifyContent='flex-end'
      overflow='hidden'
      whiteSpace='nowrap'
    >
      <Box alignItems='flex-end' display='flex' tagName='span'>
        {number ? <Digits number={number} /> : <Dashes decimals={decimals} width={size} />}
      </Box>
      {unit ? (
        <Box className={styles.unit} tagName='span'>
          {unit}
        </Box>
      ) : null}
    </Box>
  );
}

/** The top line over a single-line bar's track, on the track or, inked, over the fill. */
function Overlay({
  decimals,
  label,
  number,
  onFill,
  size,
  unit
}: {
  decimals: number | undefined;
  label: string;
  number: ReadoutNumber | null;
  onFill: boolean;
  size: number;
  unit: string | undefined;
}) {
  return (
    <Box
      alignItems='center'
      aria-hidden={onFill || undefined}
      className={[styles.overlay, onFill ? styles.onFill : styles.offFill]}
      display='flex'
      gap='1x'
      inset='none'
      position='absolute'
    >
      <Name flexGrow='1' label={label} labelClassName={styles.label} />
      <Value className={styles.lineValue} decimals={decimals} number={number} size={size} unit={unit} />
    </Box>
  );
}

const cellName = pageCell.replace(/^var\((--[^,)]+).*$/, '$1');
const paddingName = vars.padding.replace(/^var\((--[^,)]+).*$/, '$1');

/** How a bar fits: the step it takes, and whether it's a vertical bar turned a quarter (0018). */
type Fit = { step: BarFit; turned: boolean };

const roomiest: Fit = { step: 'below', turned: false };

/**
 * How a bar fits its room (`fitHorizontalBar`, `fitVerticalBar`, 0018), worked out in the page's
 * cells whenever its cell changes size. The cell, not the frame, is measured, so a turned frame
 * measures as it would upright. Every length scales with the screen (0022), so the step is the same
 * at any size. Outside a page, as if it were 4 cells square.
 */
function useBarFit(
  frame: RefObject<HTMLDivElement | null>,
  { band, ends, orientation, rail }: { band: boolean; ends: boolean; orientation: BarOrientation; rail: boolean }
): Fit {
  const [fit, setFit] = useState<Fit>(roomiest);

  useLayoutEffect(() => {
    const element = frame.current;
    const box = element?.parentElement;

    if (!element || !box) {
      return;
    }

    function measure() {
      if (!element || !box) {
        return;
      }

      const height = box.offsetHeight;
      const width = box.offsetWidth;
      const frameStyle = getComputedStyle(element);
      const cell = parseFloat(frameStyle.getPropertyValue(cellName)) || Math.min(width, height) / 4;
      const border = parseFloat(frameStyle.borderTopWidth) || 0;

      if (height > 0 && width > 0 && cell > 0) {
        const room = {
          band,
          columns: (width - 2 * border) / cell,
          ends,
          padding: paddingOf(element),
          rail,
          rows: (height - 2 * border) / cell
        };
        const vertical = orientation === 'vertical' ? fitVerticalBar(room) : undefined;
        const next: Fit =
          vertical === undefined
            ? { step: fitHorizontalBar(room), turned: false }
            : vertical === 'upright'
              ? roomiest
              : { step: vertical, turned: true };

        setFit(current => (current.step === next.step && current.turned === next.turned ? current : next));
      }
    }

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(box);

    return () => observer.disconnect();
  }, [band, ends, frame, orientation, rail]);

  return fit;
}

/** The theme's `padding` where the bar is, in cells; Phosphor's where no theme sets it. */
function paddingOf(element: HTMLElement): number {
  const padding = parseFloat(getComputedStyle(element).getPropertyValue(paddingName));

  return Number.isNaN(padding) ? parseFloat(phosphor.padding) : padding;
}

function lengthOf(number: ReadoutNumber | null): number {
  return number ? numberWidth(number) : 0;
}

/**
 * A linear gauge (0018): how much of its range a value uses, at a glance. The label and unit share
 * the top line, the label cut short when it doesn't fit, and the value sits under them on drums, as
 * on a Readout. The fill runs from zero when the scale includes it, cut by a hairline there, so a
 * scale from −5 to 10 fills either way from a third of the way along; otherwise from the low end. A
 * vertical bar's end labels sit above and below it, right-aligned with the value; a horizontal bar's
 * at the ends they name. Without end labels, a recent range or thresholds, the track grows into
 * their room. A horizontal bar too short for all of it gives way in steps (`barFit`): the value
 * moves onto the top line, then the end labels go, then the lanes thin, and last the top line is
 * drawn over the track, without the lanes. A vertical bar too narrow for its layout turns a quarter
 * and is drawn as a horizontal bar, its text along its length, giving way in the same steps; turned
 * clockwise, its scale runs the other way, so it still fills upwards. Warning turns the fill, label, unit, end labels and box
 * amber and tints the empty track; critical fills the whole widget red, as on a Readout. A reversed
 * bar runs the other way; segments are cut out of the track while each is at least a sixth of a
 * cell long.
 */
export function Bar({
  characters,
  decimals,
  ends,
  label,
  max,
  min,
  number,
  orientation = 'horizontal',
  reads = 'up',
  recent,
  reversed = false,
  segments,
  state = 'normal',
  thresholds,
  unit,
  value
}: BarProps) {
  const frame = useRef<HTMLDivElement>(null);
  useBlink(frame, state === 'critical');
  const banded = useMemo(
    () => barZones(thresholds, barScale(min, max, false), min, max).length > 0,
    [thresholds, min, max]
  );
  const { step: fit, turned } = useBarFit(frame, {
    band: banded,
    ends: ends !== undefined,
    orientation,
    rail: recent !== undefined && recent !== null
  });
  const turn: FrameTurn | undefined = turned ? (reads === 'down' ? 'right' : 'left') : undefined;
  const laidOut: BarOrientation = turned ? 'horizontal' : orientation;
  const runsBack = turn === 'right' ? !reversed : reversed;
  const at = barScale(min, max, runsBack);
  const origin = at(Math.min(max, Math.max(min, 0)));
  const level = value === null ? origin : at(value);
  const size = Math.max(characters ?? 0, lengthOf(number), 1);
  const cut = origin > 0 && origin < 1;
  const zones = useMemo(
    () => barZones(thresholds, barScale(min, max, runsBack), min, max),
    [thresholds, min, max, runsBack]
  );
  const scale = useMemo(
    () => ({ max, min, orientation: laidOut, reversed: runsBack, thresholds }),
    [max, min, laidOut, runsBack, thresholds]
  );
  const single = fit === 'single';
  const onLine = fit !== 'below';
  const shownEnds = fit === 'below' || fit === 'line' ? ends : undefined;

  return (
    <Frame
      className={[
        styles.bar,
        styles.minimum[laidOut],
        shownEnds ? undefined : styles.without.ends,
        recent && !single ? undefined : styles.without.rail,
        zones.length > 0 && !single ? undefined : styles.without.band,
        onLine && !single ? styles.onLine : undefined,
        fit === 'thin' ? styles.thin : undefined,
        single ? styles.single : undefined
      ]}
      data-state={state}
      display='grid'
      ref={frame}
      turn={turn}
    >
      {single ? null : (
        <>
          <Header label={label} unit={onLine ? undefined : unit} />
          <Value
            className={onLine ? styles.lineValue : styles.value}
            decimals={decimals}
            number={number}
            size={size}
            unit={onLine ? unit : undefined}
          />
        </>
      )}
      <Box
        className={[styles.plot[laidOut], onLine && !single ? styles.acrossLine : undefined]}
        display='grid'
        minHeight='none'
        minWidth='none'
      >
        {shownEnds ? (
          <Ends
            high={runsBack ? shownEnds[0] : shownEnds[1]}
            low={runsBack ? shownEnds[1] : shownEnds[0]}
            orientation={laidOut}
          />
        ) : null}
        {recent && !single ? (
          <Box className={[styles.track, styles.rail[laidOut]]} overflow='hidden' position='relative'>
            <BarScaleContext value={scale}>{recent}</BarScaleContext>
          </Box>
        ) : null}
        <Box
          aria-label={label}
          aria-valuemax={max}
          aria-valuemin={min}
          aria-valuenow={value ?? undefined}
          className={[styles.main, cut ? styles.cut[laidOut] : undefined]}
          containerType='size'
          cssVariables={assignInlineVars({
            [styles.ahead]: String(Math.max(origin, level)),
            [styles.behind]: String(Math.min(origin, level)),
            [styles.zero]: String(origin)
          })}
          minHeight='none'
          minWidth='none'
          overflow='hidden'
          position='relative'
          role='meter'
        >
          <Box
            className={[styles.track, segments && segments > 1 ? styles.segmented[laidOut] : undefined]}
            cssVariables={
              segments && segments > 1 ? assignInlineVars({ [styles.segments]: String(segments) }) : undefined
            }
            inset='none'
            overflow='hidden'
            position='absolute'
          >
            <FillSide orientation={laidOut} side='behind' />
            <FillSide orientation={laidOut} side='ahead' />
          </Box>
          {single ? (
            <>
              <Overlay decimals={decimals} label={label} number={number} onFill={false} size={size} unit={unit} />
              <Overlay decimals={decimals} label={label} number={number} onFill size={size} unit={unit} />
            </>
          ) : null}
        </Box>
        {zones.length > 0 && !single ? <Band orientation={laidOut} zones={zones} /> : null}
      </Box>
    </Frame>
  );
}
