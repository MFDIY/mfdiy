/** The address of a profile (ADR-0026): `/profile/<id>`, with the page shown in `?page=`. */
export function profilePath(id: string, page?: string): string {
  return `/profile/${id}${page === undefined ? '' : `?page=${encodeURIComponent(page)}`}`;
}

/** The address of a theme, opened in the theme editor (themes/theme-library.md): `/theme/<id>`. */
export function themePath(id: string): string {
  return `/theme/${id}`;
}

/** The home page's tabs, each an address of its own, so a refresh or a bookmark keeps the tab. */
export const homeTabs = [
  { label: 'Profiles', value: '/' },
  { label: 'Themes', value: '/themes' }
] as const;
