import type { DocumentOutcome } from '../documents/DocumentStore.js';
import type { ReactNode } from 'react';

import { BuiltInThemeDialog, NewThemeDialog } from '@mfdiy/builder';
import { findThemeOption, seedTokens, ThemePreview, themeOptions } from '@mfdiy/instruments';
import { THEME_SCHEMA_VERSION, type Theme } from '@mfdiy/schema';
import {
  Box,
  Button,
  IconButton,
  Inline,
  Link,
  SegmentedControl,
  Stack,
  Text,
  Tiles,
  useToast
} from '@mfdiy/ui/components';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useDocumentRequest, useThemes } from '../documents/DocumentsProvider.js';
import { copyName } from '../documents/documentText.js';
import { themePath } from '../paths.js';
import { useConnection } from '../telemetry/TelemetryProvider.js';
import { ThemeDialog } from '../themes/ThemeDialog.js';
import { pickThemeFile, unreadableThemeText } from '../themes/themeFiles.js';
import { NEW_THEME_NAME, themeFailureText } from '../themes/themeText.js';

const themeFilters = [
  { label: 'All', value: 'all' },
  { label: 'Standard', value: 'standard' },
  { label: 'Custom', value: 'custom' }
] as const;

type ThemeFilter = (typeof themeFilters)[number]['value'];

/**
 * The home page's Themes tab, at `/themes`: the standard themes, which can't be changed, so there's
 * always a safe one to fall back to, and choosing one offers to duplicate it or start a new theme,
 * then the player's own, kept on the bridge, each opening in the theme editor, with Rename,
 * Duplicate, Export and Delete behind "…". New starts a theme from a seed; Import makes one from a
 * file. A filter under the heading shows all of them, only the standard themes (Standard) or only the
 * player's own (Custom).
 */
export default function Themes() {
  const { status } = useConnection();
  const stored = useThemes();
  const request = useDocumentRequest();
  const navigate = useNavigate();
  const toast = useToast();
  const [builtInId, setBuiltInId] = useState<string | null>(null);
  const [moreId, setMoreId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [filter, setFilter] = useState<ThemeFilter>('all');

  const builtIn = findThemeOption(builtInId ?? undefined, themeOptions);
  const more = stored?.find(candidate => candidate.id === moreId);
  const own = stored?.toSorted((a, b) => a.theme.name.localeCompare(b.theme.name) || a.id.localeCompare(b.id));
  const connected = status === 'open';

  /** Makes the theme on the bridge, then opens it in the theme editor. */
  async function create(theme: Theme): Promise<DocumentOutcome> {
    setBusy(true);
    setError(undefined);

    const outcome = await request({ type: 'theme-create', theme });

    setBusy(false);

    if (outcome.status === 'ok') {
      void navigate(themePath(outcome.id));
    } else {
      setError(themeFailureText[outcome.status]);
    }

    return outcome;
  }

  async function importTheme() {
    const picked = await pickThemeFile();

    if (picked?.status === 'ok') {
      const outcome = await create(picked.theme);

      if (outcome.status !== 'ok') {
        toast.show(`Not imported. ${themeFailureText[outcome.status]}`, { dismissible: true });
      }
    } else if (picked) {
      toast.show(unreadableThemeText, { dismissible: true });
    }
  }

  function close() {
    setBuiltInId(null);
    setCreating(false);
    setError(undefined);
  }

  return (
    <>
      <Stack spacing='5x'>
        <Inline alignItems='center' justifyContent='space-between' spacing='4x'>
          <Text tagName='h1' variant='heading'>
            Themes
          </Text>
          <Inline spacing='3x'>
            <Button disabled={!connected} onClick={() => void importTheme()}>
              Import
            </Button>
            <Button disabled={!connected} onClick={() => setCreating(true)} variant='primary'>
              New
            </Button>
          </Inline>
        </Inline>
        <Box maxWidth='column'>
          <SegmentedControl
            hideLabel
            items={themeFilters}
            label='Show'
            onChange={value => setFilter(themeFilters.find(item => item.value === value)?.value ?? 'all')}
            value={filter}
          />
        </Box>
        {filter === 'custom' && own?.length === 0 ? (
          <Text color='text.dim' variant='body'>
            No custom themes yet. Start a new one, or duplicate a standard one.
          </Text>
        ) : null}
        <Tiles spacing='4x' tagName='ul'>
          {(filter === 'custom' ? [] : themeOptions).map(({ id, theme }) => (
            <ThemeCard key={id} theme={theme}>
              {card => (
                <Box {...cardFrame} {...buttonReset} onClick={() => setBuiltInId(id)} tagName='button' type='button'>
                  {card}
                </Box>
              )}
            </ThemeCard>
          ))}
          {(filter === 'standard' ? [] : (own ?? [])).map(({ id, theme }) => (
            <ThemeCard key={id} onMore={() => setMoreId(id)} theme={theme}>
              {card => (
                <Link {...cardFrame} to={themePath(id)}>
                  {card}
                </Link>
              )}
            </ThemeCard>
          ))}
        </Tiles>
      </Stack>
      {builtIn ? (
        <BuiltInThemeDialog
          busy={busy}
          error={error}
          key={builtIn.id}
          name={builtIn.theme.name}
          onClose={close}
          onDuplicate={() => void create({ ...builtIn.theme, name: copyName(builtIn.theme.name) })}
          onNew={() => {
            close();
            setCreating(true);
          }}
        />
      ) : null}
      {creating ? (
        <NewThemeDialog
          busy={busy}
          error={error}
          onClose={close}
          onCreate={seed =>
            void create({ schema: THEME_SCHEMA_VERSION, name: NEW_THEME_NAME, tokens: seedTokens(seed) })
          }
        />
      ) : null}
      {more ? (
        <ThemeDialog
          key={more.id}
          onClose={() => setMoreId(null)}
          onDuplicated={id => void navigate(themePath(id))}
          stored={more}
        />
      ) : null}
    </>
  );
}

const cardFrame = {
  borderColor: { default: 'line', hover: 'line.strong', active: 'line.strong' },
  borderStyle: 'solid',
  borderWidth: 'hairline',
  color: { default: 'text.dim', hover: 'text', active: 'text' },
  display: 'flex',
  flexDirection: 'column',
  outlineColor: 'focus',
  outlineOffset: 'focus',
  outlineStyle: { default: 'none', focusVisible: 'solid' },
  outlineWidth: 'focus',
  width: 'full'
} as const;

const buttonReset = {
  appearance: 'none',
  backgroundColor: 'transparent',
  cursor: 'default',
  fontFamily: 'inherit',
  padding: 'none',
  textAlign: 'left'
} as const;

type ThemeCardProps = {
  /** Wraps the card's preview and name in what opens it: a link or a button. */
  children: (card: ReactNode) => ReactNode;
  /** Shows "…" in the card's corner, for what else can be done with the theme. */
  onMore?: (() => void) | undefined;
  theme: Theme;
};

/** A theme in the list: its preview over its name, and "…" beside the name for a theme of the player's own. */
function ThemeCard({ children, onMore, theme }: ThemeCardProps) {
  return (
    <Box position='relative' tagName='li'>
      {children(
        <>
          <ThemePreview theme={theme} />
          <Box alignItems='center' display='flex' height='control' minWidth='none' paddingInline='2x'>
            <Box flexGrow='1' minWidth='none'>
              <Text truncate variant='body'>
                {theme.name}
              </Text>
            </Box>
            {onMore ? <Box flexShrink='0' width='control' /> : null}
          </Box>
        </>
      )}
      {onMore ? (
        <Box bottom='none' position='absolute' right='none'>
          <IconButton icon='more_horiz' label={`More for ${theme.name}`} onClick={onMore} />
        </Box>
      ) : null}
    </Box>
  );
}
