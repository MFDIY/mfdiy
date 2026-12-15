import { tokenNames, tokens, type TokenName } from '@mfdiy/schema';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/*
 * Keeps the theme contract's fallback graph layered (ADR-0006): each token falls back to the layer
 * above its own (component → semantic → primitive), never sideways into another widget's tokens,
 * and each widget reads only its own component tokens. Reads are found by their literal names in
 * the source (`token('bar.fill')`), so no token is read through a computed name outside the
 * exempt files below.
 *
 * `knownViolations` lists what breaks the rules today. A new violation fails the test, and so does
 * fixing one without taking it off the list, so the list always says what's left to do.
 */

const repository = join(import.meta.dirname, '../../../..');

/**
 * Where the contract's tokens are read: the instruments, the app and builder that host them, and the
 * builder chrome, which resolves the shared names from its own theme (`shared('…')`, ADR-0005).
 */
const scanned = ['packages/instruments/src', 'packages/builder/src', 'apps/app/src', 'packages/ui/src/styles/themes'];

/** Draw the theme itself rather than a widget, so they may read any token, by any name. */
const exempt = ['ThemePreview.css.ts'];

/** The files that may read a component token, by its first segment: the part it belongs to. */
const owners: Record<string, readonly string[]> = {
  bar: ['Bar.css.ts'],
  label: ['Label.css.ts'],
  light: ['Light.css.ts'],
  press: ['Pressable.css.ts'],
  readout: ['Readout.css.ts']
};

/**
 * Semantic tokens that share a default on purpose, by that default: they mean different things that
 * only start out alike. A theme may set its background to a mid tone (themes/contract.md), while text
 * on a fill needs the far end of the scale to stay readable. Decided by the maintainer on 2026-12-02.
 */
const sharedDefaults: Partial<Record<TokenName, readonly TokenName[]>> = {
  'neutral.1': ['background', 'status.critical.text', 'status.warning.text']
};

/** Read by `applyTokens` into variables of their own rather than through `token()`. */
const readByApplyTokens: readonly TokenName[] = ['light.fill', 'warning.fill'];

const knownViolations: string[] = [];

type Spec = { fallback?: string; tier: 'component' | 'primitive' | 'semantic'; type: string };

const spec = (name: TokenName): Spec => tokens[name] as Spec;

const fallbackOf = (name: TokenName): TokenName | undefined => spec(name).fallback as TokenName | undefined;

const ownerOf = (name: TokenName): string => name.split('.')[0] ?? name;

const isScaleStep = (name: TokenName): boolean => /\.\d$/.test(name);

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter(file => /\.tsx?$/.test(file) && !/\.(test|stories)\.tsx?$/.test(file))
    .map(file => join(directory, file));
}

const READ = /\b(?:token|fontFamily|shared)\('([a-z0-9.]+)'\)/g;

/** Every literal token read in the scanned sources, as `[file, token]`. */
const reads: [file: string, name: TokenName][] = scanned
  .flatMap(directory => sourceFiles(join(repository, directory)))
  .flatMap(file =>
    [...readFileSync(file, 'utf8').matchAll(READ)].map(
      match => [relative(repository, file), match[1] as TokenName] as [string, TokenName]
    )
  );

function graphViolations(): string[] {
  const violations: string[] = [];

  for (const name of tokenNames) {
    const fallback = fallbackOf(name);

    if (fallback === undefined) {
      continue;
    }

    const from = spec(name);
    const to = spec(fallback);

    if (from.type !== to.type) {
      violations.push(`${name} → ${fallback}: a ${from.type} falls back to a ${to.type}`);
    }

    if (from.tier === 'semantic' && to.tier === 'component') {
      violations.push(`${name} → ${fallback}: a semantic token falls back to a component token`);
    }

    if (from.tier === 'component' && to.tier === 'component' && ownerOf(name) !== ownerOf(fallback)) {
      violations.push(`${name} → ${fallback}: falls back sideways into another part's token`);
    }

    // Lengths, durations and the like have no semantic layer, so only colours must pass through it.
    if (from.tier === 'component' && to.tier === 'primitive' && from.type === 'color') {
      violations.push(`${name} → ${fallback}: a component colour skips the semantic layer`);
    }
  }

  const semanticByPrimitive = new Map<TokenName, TokenName[]>();

  for (const name of tokenNames) {
    const fallback = fallbackOf(name);

    if (spec(name).tier === 'semantic' && fallback !== undefined && spec(fallback).tier === 'primitive') {
      semanticByPrimitive.set(fallback, [...(semanticByPrimitive.get(fallback) ?? []), name]);
    }
  }

  for (const [primitive, names] of semanticByPrimitive) {
    const shared = sharedDefaults[primitive] ?? [];

    if (names.length > 1 && !(names.length === shared.length && names.every(name => shared.includes(name)))) {
      violations.push(
        `${names.join(', ')} → ${primitive}: semantic tokens side by side; one should lead to the others`
      );
    }
  }

  return violations;
}

function readViolations(): string[] {
  const violations = new Set<string>();

  for (const [file, name] of reads) {
    const fileName = basename(file);

    if (exempt.includes(fileName)) {
      continue;
    }

    const { tier, type } = spec(name);

    if (tier === 'component' && !(owners[ownerOf(name)] ?? []).includes(fileName)) {
      violations.add(`${file} reads ${name}, another part's token`);
    }

    if (tier === 'primitive' && type === 'color') {
      violations.add(`${file} reads ${name}, a colour step, rather than what it means`);
    }
  }

  return [...violations];
}

function unreadViolations(): string[] {
  const reached = new Set<TokenName>();

  for (const name of readByApplyTokens) {
    reached.add(name);
  }

  for (const [, name] of reads) {
    for (let link: TokenName | undefined = name; link !== undefined; link = fallbackOf(link)) {
      reached.add(link);
    }
  }

  // All nine steps of a scale are exposed on purpose, read or not (ADR-0007).
  return tokenNames
    .filter(name => !reached.has(name) && !isScaleStep(name))
    .map(name => `${name} is never read, directly or as a fallback`);
}

describe('the token graph', () => {
  it('finds reads to check', () => {
    expect(reads.length).toBeGreaterThan(50);
  });

  it('names an owner for every component token', () => {
    const components = tokenNames.filter(name => spec(name).tier === 'component');

    expect(components.filter(name => owners[ownerOf(name)] === undefined)).toEqual([]);
  });

  it('breaks no rules but the known ones', () => {
    expect([...graphViolations(), ...readViolations(), ...unreadViolations()].sort()).toEqual(
      [...knownViolations].sort()
    );
  });
});
