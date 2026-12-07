import { findThemeOption, pageToken } from '@mfdiy/instruments';
import { uiVars } from '@mfdiy/ui';
import { Box, ButtonLink, Divider, Logomark, Text, TextLink, Tiles } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useState, type ReactNode } from 'react';

import * as styles from './Landing.css.js';
import { EditorStage } from './editor/EditorStage.js';
import { Hero, showcase } from './hero/Hero.js';
import { EveryTheme } from './themes/EveryTheme.js';
import { SeedYourOwn } from './themes/SeedYourOwn.js';
import { ThemeGallery } from './themes/ThemeGallery.js';

const REPOSITORY = 'https://github.com/MFDIY/mfdiy';

const steps = [
  {
    title: 'Run the bridge',
    text: 'A small program on your gaming PC reads the game’s telemetry and shares it on your home network. Your devices need nothing but a browser.'
  },
  {
    title: 'Build a profile',
    text: 'Drag widgets onto pages, connect them to your ship’s data and actions, and pick a theme or make your own. No code.'
  },
  {
    title: 'Fly with it',
    text: 'Scan a QR code with a phone or tablet and your MFD opens. Every save shows on every device at once.'
  }
];

const widgets = [
  {
    name: 'Readout',
    text: 'A number as large as its box allows, with digits that roll and its recent history behind it.'
  },
  { name: 'Bar', text: 'A level along a track, across or upright, with its alerts and its recent range beside it.' },
  { name: 'Light', text: 'An annunciator: lit while something is on, amber or red when a number needs you.' },
  { name: 'Label', text: 'A name on the page, or a key that sends an action to the game.' }
];

/**
 * mfdiy.app: what MFDIY is, shown on a live MFD, in the brand's Panel white (0022). The logomark
 * takes the accent of the theme the MFD wears, as it does in the app, and so does the page's one
 * call to action: the brand's accent, which the primary button is drawn in, becomes the theme's
 * there, with its brighter and dimmer steps for hover and press.
 */
export function Landing() {
  const [shown, setShown] = useState(showcase[0]!.id);
  const theme = (findThemeOption(shown, showcase) ?? showcase[0]!).theme;
  const accent = pageToken('accent', theme.tokens, undefined);
  const themedAction = assignInlineVars({
    [uiVars['accent']]: accent,
    [uiVars['accent.hover']]: pageToken('accent.9', theme.tokens, undefined),
    [uiVars['accent.pressed']]: pageToken('accent.7', theme.tokens, undefined)
  });

  return (
    <Box display='flex' flexDirection='column' minHeight='viewport'>
      <Box alignItems='center' display='flex' height='control' paddingRight='3x' tagName='header'>
        <Logomark color={accent} />
        <Box flexGrow='1' />
        <TextLink to={REPOSITORY}>GitHub</TextLink>
      </Box>
      <Divider />
      <Box
        alignItems='center'
        display='flex'
        flexDirection='column'
        flexGrow='1'
        gap='8x'
        paddingBlock='7x'
        paddingInline='5x'
        tagName='main'
      >
        <Box
          alignItems={{ default: 'stretch', 900: 'center' }}
          display='flex'
          flexDirection={{ default: 'column', 900: 'row' }}
          gap='7x'
          maxWidth='page'
          tagName='section'
          width='full'
        >
          <Box display='flex' flexDirection='column' flexShrink='0' gap='5x' width={{ default: 'auto', 900: 'column' }}>
            <Text color='text.dim' tagName='p' variant='label'>
              Free · Open source · In development
            </Text>
            <Text tagName='h1' variant='display'>
              Build your own MFD.
            </Text>
            <Text color='text.dim' tagName='p' variant='value'>
              Don’t settle for someone else’s dashboard. MFDIY turns any phone or tablet into a multi-function display
              for your ship, driven by live game telemetry. No code, no account.
            </Text>
            <Box display='flex' flexWrap='wrap' gap='3x'>
              <ButtonLink cssVariables={themedAction} to={REPOSITORY} variant='primary'>
                Follow on GitHub
              </ButtonLink>
            </Box>
          </Box>
          <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
            <Hero onShownChange={setShown} shown={shown} />
          </Box>
        </Box>
        <Section title='Build it without code'>
          <Text color='text.dim' tagName='p' variant='value'>
            Drag widgets onto a page and connect them to your ship. This is the real profile editor.
          </Text>
          <Box display='flex' flexWrap='wrap' gap='3x'>
            <ButtonLink reloadDocument to='/try/'>
              Try it
            </ButtonLink>
          </Box>
          <EditorStage />
        </Section>
        <Section title='Themes · A: Gallery'>
          <ThemesIntro />
          <ThemeGallery />
        </Section>
        <Section title='Themes · B: Seed your own'>
          <ThemesIntro />
          <SeedYourOwn />
        </Section>
        <Section title='Themes · C: One MFD, every theme'>
          <ThemesIntro />
          <EveryTheme />
        </Section>
        <Section title='How it works'>
          <Tiles spacing='4x' tagName='ul'>
            {steps.map((step, index) => (
              <Card key={step.title} kicker={String(index + 1).padStart(2, '0')} title={step.title}>
                {step.text}
              </Card>
            ))}
          </Tiles>
        </Section>
        <Section title='Widgets'>
          <Tiles spacing='4x' tagName='ul'>
            {widgets.map(widget => (
              <Card key={widget.name} title={widget.name}>
                {widget.text}
              </Card>
            ))}
          </Tiles>
        </Section>
      </Box>
      <Divider />
      <Box paddingBlock='5x' paddingInline='5x' tagName='footer'>
        <Text color='text.faint' tagName='p' variant='body'>
          MFDIY is free and open source under the MIT licence. It’s an unofficial fan project, not affiliated with or
          endorsed by any game developer or publisher.
        </Text>
      </Box>
    </Box>
  );
}

function ThemesIntro() {
  return (
    <Text color='text.dim' tagName='p' variant='value'>
      A theme is how your MFD looks: its colours, fonts and lines. Four standard themes come with MFDIY, or make your
      own in the theme editor. The theme is yours to choose, for each profile and each page.
    </Text>
  );
}

function Section({ children, title }: { children: ReactNode; title: string }) {
  return (
    <Box display='flex' flexDirection='column' gap='5x' maxWidth='page' tagName='section' width='full'>
      <Text className={styles.sectionHeading} tagName='h2'>
        {title}
      </Text>
      {children}
    </Box>
  );
}

function Card({ children, kicker, title }: { children: ReactNode; kicker?: string; title: string }) {
  return (
    <Box
      borderColor='line'
      borderStyle='solid'
      borderWidth='hairline'
      display='flex'
      flexDirection='column'
      gap='3x'
      height='full'
      padding='4x'
    >
      {kicker ? (
        <Text color='text.faint' variant='value'>
          {kicker}
        </Text>
      ) : null}
      <Text tagName='h3' variant='heading'>
        {title}
      </Text>
      <Text color='text.dim' tagName='p' variant='body'>
        {children}
      </Text>
    </Box>
  );
}
