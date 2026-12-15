import * as v from 'valibot';

import { MfdDocumentSchema, PageIdSchema, type MfdDocument } from './document.js';
import { IdSchema } from './signals.js';
import { ThemeSchema } from './tokens.js';

/*
 * The library of saved documents (called profiles in the interface). It lives on the bridge, so
 * every device on the network shares it. See ADR-0041.
 */

/** Given out by the bridge, and also the document's file name, hence the narrow format. */
export const DocumentIdSchema = v.pipe(v.string(), v.regex(/^[a-z0-9]{8,32}$/));

/** Goes up by one with every change, so a save based on an older version can be refused. */
export const RevisionSchema = v.pipe(v.number(), v.safeInteger(), v.minValue(1));

/** Names a theme the player has, such as a built-in one (`cherenkov`). */
export const ThemeIdSchema = IdSchema;

/**
 * The player's choice of theme for one profile and its pages (ADR-0012): the page's, else the
 * profile's, else the player's default. Kept beside the document, never in it, so it's never
 * shared with the profile. A theme that no longer exists counts as not chosen.
 */
export const ProfileThemesSchema = v.object({
  /** Overrides the profile's theme on a page, by the page's id. */
  pages: v.optional(v.record(PageIdSchema, ThemeIdSchema)),
  /** The profile's theme, on every page without one of its own. */
  profile: v.optional(ThemeIdSchema)
});

export type ProfileThemes = v.InferOutput<typeof ProfileThemesSchema>;

/** A saved document as the bridge stores and sends it. */
export const StoredDocumentSchema = v.object({
  id: DocumentIdSchema,
  revision: RevisionSchema,
  /** Milliseconds since the Unix epoch. */
  updatedAt: v.number(),
  document: MfdDocumentSchema,
  /** The player's themes for it, saved with it but not part of it (ADR-0012). */
  themes: v.optional(ProfileThemesSchema)
});

export type StoredDocument = v.InferOutput<typeof StoredDocumentSchema>;

/**
 * A theme of the player's own as the bridge stores and sends it (themes/theme-library.md), with an id
 * from the bridge, which never matches a built-in theme's. Built-in themes are never stored.
 */
export const StoredThemeSchema = v.object({
  id: DocumentIdSchema,
  revision: RevisionSchema,
  /** Milliseconds since the Unix epoch. */
  updatedAt: v.number(),
  theme: ThemeSchema
});

export type StoredTheme = v.InferOutput<typeof StoredThemeSchema>;

/** Enough to list a document without sending all of it. */
export const DocumentSummarySchema = v.object({
  id: DocumentIdSchema,
  revision: RevisionSchema,
  updatedAt: v.number(),
  name: MfdDocumentSchema.entries.name,
  game: MfdDocumentSchema.entries.game,
  pageCount: v.pipe(v.number(), v.integer(), v.minValue(1))
});

export type DocumentSummary = v.InferOutput<typeof DocumentSummarySchema>;

export function summariseDocument({ id, revision, updatedAt, document }: StoredDocument): DocumentSummary {
  return { id, revision, updatedAt, name: document.name, game: document.game, pageCount: document.pages.length };
}

/** The theme chosen for a page, before falling back to the profile's (themes/choosing-a-theme.md). */
export function chosenTheme(themes: ProfileThemes | undefined, pageId: string): string | undefined {
  return themes?.pages?.[pageId] ?? themes?.profile;
}

/** The profile's theme set to `id`, or cleared with `undefined`; `undefined` when nothing is left. */
export function withProfileTheme(themes: ProfileThemes | undefined, id: string | undefined): ProfileThemes | undefined {
  return tidyThemes({ ...themes, profile: id });
}

/** A page's own theme set to `id`, or cleared with `undefined`, so it wears the profile's again. */
export function withPageTheme(
  themes: ProfileThemes | undefined,
  pageId: string,
  id: string | undefined
): ProfileThemes | undefined {
  return tidyThemes({ ...themes, pages: { ...themes?.pages, [pageId]: id } });
}

/** Without the themes of pages the document no longer has, e.g. after deleting one. */
export function pruneThemes(themes: ProfileThemes | undefined, document: MfdDocument): ProfileThemes | undefined {
  const pageIds = new Set(document.pages.map(page => page.id));

  return tidyThemes({
    ...themes,
    pages: Object.fromEntries(Object.entries(themes?.pages ?? {}).filter(([pageId]) => pageIds.has(pageId)))
  });
}

/** Leaves out what isn't set, so "no themes" is always `undefined`. */
function tidyThemes({
  pages,
  profile
}: {
  pages?: Record<string, string | undefined> | undefined;
  profile?: string | undefined;
}) {
  const chosenPages = Object.entries(pages ?? {}).filter((entry): entry is [string, string] => entry[1] !== undefined);
  const tidy: ProfileThemes = {
    ...(chosenPages.length > 0 ? { pages: Object.fromEntries(chosenPages) } : {}),
    ...(profile === undefined ? {} : { profile })
  };

  return tidy.pages || tidy.profile ? tidy : undefined;
}
