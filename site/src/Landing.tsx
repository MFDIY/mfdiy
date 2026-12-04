import { findThemeOption, pageToken, themeOptions } from '@mfdiy/instruments';
import { Box, ButtonLink, Divider, Logomark, Text, TextLink, Tiles } from '@mfdiy/ui/components';
import { useState, type ReactNode } from 'react';

import { Hero } from './hero/Hero.js';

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
 * takes the accent of the theme the MFD wears, as it does in the app.
 */
export function Landing() {
  const [shown, setShown] = useState(themeOptions[0]!.id);
  const theme = (findThemeOption(shown) ?? themeOptions[0]!).theme;

  return (
    <Box display='flex' flexDirection='column' minHeight='viewport'>
      <Box alignItems='center' display='flex' height='control' paddingRight='3x' tagName='header'>
        <Logomark color={pageToken('accent', theme.tokens, undefined)} />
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
              <ButtonLink to={REPOSITORY} variant='primary'>
                Follow on GitHub
              </ButtonLink>
            </Box>
          </Box>
          <Box display='flex' flexBasis='fluid' flexDirection='column' flexGrow='1' gap='4x' minWidth='none'>
            <Hero onShownChange={setShown} shown={shown} />
            <Text color='text.faint' tagName='p' variant='body'>
              A live page on a simulated flight, in {theme.name}. Press a theme to wear it, or Lights and Doors.
            </Text>
          </Box>
        </Box>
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

function Section({ children, title }: { children: ReactNode; title: string }) {
  return (
    <Box display='flex' flexDirection='column' gap='5x' maxWidth='page' tagName='section' width='full'>
      <Text color='text.dim' tagName='h2' variant='label'>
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
