import { cherenkov } from '@mfdiy/instruments';
import { BLINK_STEPS, resolveToken, tokenNames, tokens, type TokenName, type TokenValues } from '@mfdiy/schema';

const steps = (name: TokenName, values: TokenValues) =>
  Number(resolveToken(name, { ...cherenkov, ...values }) ?? 0) || 0;

/** The fades that share the beat with steps on (`sharesBeatWith`), primitives first, so widgets' follow theirs. */
const fades = tokenNames.flatMap(name => {
  const spec = tokens[name] as { sharesBeatWith?: string };

  return spec.sharesBeatWith === undefined ? [] : [{ fade: name, on: spec.sharesBeatWith as TokenName }];
});

/**
 * The changes a theme takes when one token changes: that token's, then every fade that no longer
 * fits beside its steps on lowered to what they leave, so on and fade never exceed the beat's
 * twelve steps (themes/values.md). Setting 10/12 on with 4 fading leaves 2.
 */
export function withBeatKept(
  name: TokenName,
  value: string | undefined,
  values: TokenValues
): [TokenName, string | undefined][] {
  const next: TokenValues = { ...values, [name]: value };
  const changes: [TokenName, string | undefined][] = [[name, value]];

  for (const { fade, on } of fades) {
    const room = BLINK_STEPS - steps(on, next);

    if (steps(fade, next) > room) {
      next[fade] = String(room);
      changes.push([fade, String(room)]);
    }
  }

  return changes;
}

/**
 * Whether a fade has nothing to fade from, as its steps on are 0, so the widget never lights up
 * (widgets/alerts.md).
 */
export function fadeIsIdle(name: TokenName, values: TokenValues): boolean {
  const on = fades.find(entry => entry.fade === name)?.on;

  return on !== undefined && steps(on, values) === 0;
}

/** How many steps a fade may take: what its steps on leave of the beat. */
export function fadeRoom(name: TokenName, values: TokenValues): number {
  const on = fades.find(entry => entry.fade === name)?.on;

  return on === undefined ? BLINK_STEPS : BLINK_STEPS - steps(on, values);
}
