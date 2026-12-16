import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { resolveInput, type OptionSpec, type OptionValue, type WidgetManifest } from './manifest.js';
import { widgetManifests } from './widgets.js';

const input = resolveInput(
  { id: 'speed', label: 'Speed', group: 'Flight', kind: 'number', min: 0, max: 1200, unit: 'm/s' },
  64,
  undefined
);

function draw({ Component, inputs }: WidgetManifest, options: Record<string, OptionValue>): string {
  return renderToStaticMarkup(
    <Component
      action={undefined}
      inputs={Object.fromEntries(Object.keys(inputs).map(name => [name, input]))}
      options={options}
    />
  );
}

function otherValues(spec: OptionSpec): OptionValue[] {
  switch (spec.type) {
    case 'boolean':
      return [!spec.default];
    case 'choice':
      return spec.choices.map(choice => choice.value).filter(value => value !== spec.default);
    case 'number':
      return [spec.max ?? spec.default + 1];
    case 'string':
      return [`${spec.default}Other`];
  }
}

const options = Object.values(widgetManifests).flatMap(manifest =>
  Object.entries(manifest.options).map(([key, spec]) => ({ key, manifest, name: `${manifest.type}: ${key}`, spec }))
);

describe('an option', () => {
  it.each(options)('$name, unset, draws the default the properties panel shows', ({ key, manifest, spec }) => {
    expect(draw(manifest, {})).toBe(draw(manifest, { [key]: spec.default }));
  });

  // Without this, the check above would pass for an option the widget never reads.
  it.each(options)('$name draws its other values differently', ({ key, manifest, spec }) => {
    for (const value of otherValues(spec)) {
      expect(draw(manifest, { [key]: value })).not.toBe(draw(manifest, { [key]: spec.default }));
    }
  });

  it.each(options)('$name ignores a stored value of the wrong kind', ({ key, manifest, spec }) => {
    expect(draw(manifest, { [key]: spec.type === 'number' ? 'wrong' : 7 })).toBe(draw(manifest, {}));
  });
});
