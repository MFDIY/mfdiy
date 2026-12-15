import type { PageChoice } from './title.js';
import type { Layout, Page, ProfileThemes, TokenValues } from '@mfdiy/schema';

import { defaultThemeOption, findThemeOption, useThemeOptions, widgetManifests } from '@mfdiy/instruments';
import { withPageTheme, withProfileTheme } from '@mfdiy/schema';

import { withPageSignals, type Catalogue } from '../palette/choices.js';

import { PageProperties, type PagePropertiesProps } from './PageProperties.js';
import { ProfileProperties, type ProfileSettings } from './ProfileProperties.js';
import { UnknownWidgetProperties } from './UnknownWidgetProperties.js';
import { WidgetProperties } from './WidgetProperties.js';

export type PropertiesPanelProps = Pick<PagePropertiesProps, 'onDelete' | 'onDuplicate'> & {
  catalogue: Catalogue;
  documentTokens: TokenValues | undefined;
  /**
   * Focuses the page's name field while nothing is selected, e.g. on a page just duplicated
   * (builder/properties-panel.md).
   */
  focusPageName?: boolean | undefined;
  layout: Layout;
  /**
   * `merge` names a run of typing in one field; changes with the same one are one undo step
   * (builder/profile-editor.md).
   */
  onChange: (page: Page, merge?: string) => void;
  /** Changes the profile's settings; see `profile`. */
  onProfileChange?: ((profile: ProfileSettings, merge?: string) => void) | undefined;
  /** Shows the profile's settings, from the page's theme (themes/choosing-a-theme.md). */
  onShowProfile?: (() => void) | undefined;
  /** Changes the player's themes for the profile and its pages (ADR-0012). Without it, there are no theme fields. */
  onThemesChange?: ((themes: ProfileThemes | undefined) => void) | undefined;
  /** Fires with a slot's section opened, or `null` when it's closed; see `section`. */
  onSectionChange: (section: string | null) => void;
  onSelect: (id: string | null) => void;
  /** Fires with the widget's tab picked; see `tab`. */
  onTabChange: (tab: string) => void;
  page: Page;
  /** The profile's pages, which a page button can show (widgets/pressing.md). */
  pages: readonly PageChoice[];
  /** The profile's settings, shown instead of the page's while nothing is selected, with `onProfileChange`. */
  profile?: ProfileSettings | undefined;
  /** The player's themes for the profile and its pages (ADR-0012), with `onThemesChange`. */
  themes?: ProfileThemes | undefined;
  /**
   * A slot's open section (builder/connecting-data.md), kept by the editor so it stays open from one
   * widget to the next, as `tab`.
   */
  section: string | null;
  selectedId: string | null;
  /**
   * The widget's open tab (builder/properties-panel.md), kept by the editor so it stays open from one
   * widget to the next; one a widget doesn't have opens its Widget tab.
   */
  tab: string;
  /** No page button leads to the page (builder/shared-subgrids.md). */
  unreachable?: boolean | undefined;
};

/**
 * The properties panel (builder/properties-panel.md): the selected widget's, generated from its
 * manifest, or the page's while nothing is selected, or the profile's after its label was pressed. A
 * widget of a type this version doesn't know can only be removed. Fits any box, as a sidebar or in a
 * sheet (builder/panels-and-sheets.md).
 */
export function PropertiesPanel({
  focusPageName,
  onDelete,
  onDuplicate,
  onProfileChange,
  onShowProfile,
  onThemesChange,
  profile,
  selectedId,
  themes,
  unreachable,
  ...props
}: PropertiesPanelProps) {
  const { layout, onChange, page } = props;
  const options = useThemeOptions();
  const widget = page.widgets.find(candidate => candidate.id === selectedId);
  const manifest = widget ? widgetManifests[widget.type] : undefined;

  if (!widget && profile && onProfileChange) {
    return (
      <ProfileProperties
        onChange={onProfileChange}
        onThemeChange={onThemesChange && (id => onThemesChange(withProfileTheme(themes, id)))}
        profile={profile}
        theme={themes?.profile}
      />
    );
  }

  if (widget && !manifest) {
    return (
      <UnknownWidgetProperties
        key={widget.id}
        onChange={onChange}
        onSelect={props.onSelect}
        page={page}
        widget={widget}
      />
    );
  }

  return widget && manifest ? (
    <WidgetProperties
      {...props}
      catalogue={withPageSignals(props.catalogue, props.pages)}
      key={widget.id}
      manifest={manifest}
      widget={widget}
    />
  ) : (
    <PageProperties
      focusName={focusPageName}
      key={page.id}
      layout={layout}
      onChange={onChange}
      onDelete={onDelete}
      onDuplicate={onDuplicate}
      onShowProfile={onShowProfile}
      onThemeChange={onThemesChange && (id => onThemesChange(withPageTheme(themes, page.id, id)))}
      page={page}
      profileTheme={(findThemeOption(themes?.profile, options) ?? defaultThemeOption).id}
      theme={themes?.pages?.[page.id]}
      unreachable={unreachable}
    />
  );
}
