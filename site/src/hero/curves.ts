/** A value at a moment of a scripted flight, in seconds. */
export type Key = readonly [seconds: number, value: number];

/**
 * The value at `t` along keys, on a monotone cubic (Fritsch–Carlson): it passes through every key
 * without overshooting, holds still where two keys are level, and changes smoothly through the
 * others, so a climb doesn't stop at each key on its way up.
 */
export function along(keys: readonly Key[], t: number): number {
  const next = keys.findIndex(([at]) => at > t);

  if (next <= 0) {
    return (next === 0 ? keys[0] : keys.at(-1))?.[1] ?? 0;
  }

  const [from, start] = keys[next - 1]!;
  const [to, end] = keys[next]!;
  const width = to - from;
  const share = (t - from) / width;
  const share2 = share * share;
  const share3 = share2 * share;

  return (
    (2 * share3 - 3 * share2 + 1) * start +
    (share3 - 2 * share2 + share) * width * tangent(keys, next - 1) +
    (-2 * share3 + 3 * share2) * end +
    (share3 - share2) * width * tangent(keys, next)
  );
}

function slope(keys: readonly Key[], index: number): number {
  const [from, start] = keys[index]!;
  const [to, end] = keys[index + 1]!;

  return (end - start) / (to - from);
}

function tangent(keys: readonly Key[], index: number): number {
  if (index === 0 || index === keys.length - 1) {
    return 0;
  }

  const before = slope(keys, index - 1);
  const after = slope(keys, index);

  if (before * after <= 0) {
    return 0;
  }

  const mean = (before + after) / 2;

  return Math.sign(mean) * Math.min(Math.abs(mean), 3 * Math.min(Math.abs(before), Math.abs(after)));
}

/** A small, repeatable jitter, as a value from the game never holds perfectly still. */
export function jitter(t: number, size: number): number {
  return size * (0.5 * Math.sin(t * 7.3) + 0.3 * Math.sin(t * 3.1 + 1) + 0.2 * Math.sin(t * 13.7 + 2));
}
