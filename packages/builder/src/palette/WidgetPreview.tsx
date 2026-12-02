import { applyTokens, mfdRoot, resolveInput, type ResolvedInput, type WidgetManifest } from '@mfdiy/instruments';
import { bindingFor, type Binding, type SignalDefinition, type TokenValues } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';

import * as styles from './WidgetPreview.css.js';

const sample: SignalDefinition = {
  id: 'sample',
  label: 'Sample',
  group: 'Sample',
  kind: 'number',
  min: 0,
  max: 100,
  unit: '%'
};

/** A number's first alert level: warning before critical, high before low (0023). */
function firstAlert(signal: SignalDefinition): number | undefined {
  if (signal.kind !== 'number') {
    return undefined;
  }

  const { high, low } = signal.thresholds ?? {};

  return high?.warning ?? low?.warning ?? high?.critical ?? low?.critical;
}

/** A made-up value that a widget looks good with: two thirds of a number's range, 67 on the sample. */
function sampleValue(signal: SignalDefinition): ResolvedInput['value'] {
  switch (signal.kind) {
    case 'boolean':
      return true;
    case 'enum':
      return signal.options[0]?.value ?? null;
    case 'string':
      return 'ABC';
    case 'number':
      return Math.round(signal.min + (signal.max - signal.min) * 0.67);
  }
}

/**
 * A number at its first alert level, for a widget that shows something only then, like a Light. A
 * number without alert levels gets a made-up warning level at the sample value, as a preview shows
 * the widget when it matters, not idle.
 */
function alertingInput(signal: SignalDefinition): ResolvedInput {
  const binding = bindingFor(signal);
  const alert = firstAlert(signal);

  if (signal.kind !== 'number' || alert !== undefined) {
    return resolveInput(signal, alert ?? sampleValue(signal), binding);
  }

  const value = sampleValue(signal);
  const madeUp: Binding = { ...binding, thresholds: { high: { warning: { on: true, value: Number(value) } } } };

  return resolveInput(signal, value, madeUp);
}

type WidgetPreviewProps = {
  documentTokens: TokenValues | undefined;
  /** Replaces the widget's own name. */
  label?: string | undefined;
  manifest: WidgetManifest;
  pageTokens: TokenValues | undefined;
  /** What to show; made up unless given. */
  signal?: SignalDefinition | undefined;
};

/** What a widget looks like on the page it's about to be added to, showing the first kind of signal it accepts. */
export function WidgetPreview({ documentTokens, label, manifest, pageTokens, signal }: WidgetPreviewProps) {
  const inputs = Object.entries(manifest.inputs).map(([name, { accepts }]): [string, ResolvedInput] => {
    const shown: SignalDefinition =
      signal ?? (accepts[0] !== 'boolean' && accepts.includes('number') ? sample : { ...sample, kind: 'boolean' });

    return [
      name,
      manifest.previewAlerting ? alertingInput(shown) : resolveInput(shown, sampleValue(shown), bindingFor(shown))
    ];
  });

  const widget = (
    <manifest.Component
      action={undefined}
      inputs={Object.fromEntries(inputs)}
      options={{
        ...Object.fromEntries(Object.entries(manifest.options).map(([name, spec]) => [name, spec.default])),
        ...manifest.previewOptions,
        label: label ?? manifest.label
      }}
    />
  );

  return (
    // Page tokens on top of the document's, as on the canvas.
    <Box className={mfdRoot} cssVariables={applyTokens(documentTokens)} height='full'>
      <Box
        className={styles.surface}
        cssVariables={applyTokens(pageTokens)}
        height='full'
        overflow={manifest.previewShrunk ? 'hidden' : undefined}
        position={manifest.previewShrunk ? 'relative' : undefined}
      >
        {manifest.previewShrunk ? (
          <Box className={styles.shrunk} position='absolute'>
            {widget}
          </Box>
        ) : (
          widget
        )}
      </Box>
    </Box>
  );
}
