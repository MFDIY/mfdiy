import { findThemeOption, pageToken } from '@mfdiy/instruments';
import { uiVars } from '@mfdiy/ui';
import { Box, ButtonLink, Divider, Logomark, Text, TextLink, Tiles } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useState, type ReactNode } from 'react';

import * as styles from './Landing.css.js';
import { EditorStage } from './editor/EditorStage.js';
import { Hero, showcase } from './hero/Hero.js';
import { Subscribe, subscribeConfig } from './subscribe/Subscribe.js';
import { SeedYourOwn } from './themes/SeedYourOwn.js';

const REPOSITORY = 'https://github.com/MFDIY/mfdiy';

const steps = [
  {
    title: 'Start MFDIY on your PC',
    text: 'The bridge, a small program on your gaming PC, reads your ship’s data from the game and shares it on your home network.'
  },
  {
    title: 'Build your MFD',
    text: 'Drag widgets onto pages, connect each one to your ship, and pick a theme. No code, no account.'
  },
  {
    title: 'Scan and fly',
    text: 'Scan the QR code with a phone or tablet and your MFD opens in its browser. Every change you save shows on every device at once.'
  }
];

const features = [
  {
    title: 'Read at a glance',
    text: 'Numbers as large as their space allows, on digits that roll, with steady numbers to stop them flickering while they hold.'
  },
  {
    title: 'Alerts that get your attention',
    text: 'A number turns amber or red when it needs you, and critical blinks, so you notice it in the middle of a fight.'
  },
  {
    title: 'Recent history',
    text: 'See where a number has been, not just where it is: its last 10 seconds to 5 minutes, drawn with it.'
  },
  {
    title: 'Press to act',
    text: 'Any widget can be a button: switch pages or send an action to the game, and see whether the game took it.'
  },
  {
    title: 'A page for every job',
    text: 'One page for flying, another for combat, with keys that stay in place on every page to switch between them.'
  },
  {
    title: 'Fits your screen',
    text: 'Build for one screen’s shape, and your MFD keeps it on any phone or tablet, or stretches to fill the screen.'
  }
];

const questions = [
  {
    question: 'When can I fly with it?',
    answer:
      'When the beta opens. The game’s telemetry, which MFDIY reads, was taken out in a recent patch, and the beta waits for it to return. Until then, try the profile editor in your browser.'
  },
  {
    question: 'What do I need?',
    answer:
      'A Windows PC that runs the game, and a phone or tablet with a web browser on the same home network. Nothing to install on the phone or tablet.'
  },
  {
    question: 'Do I need an account?',
    answer:
      'No. MFDIY runs on your PC and your home network, not in the cloud, and your profiles and themes are saved on your PC.'
  },
  {
    question: 'Is it really free?',
    answer: 'Yes. Everything a player uses is free and always will be, and MFDIY is open source under the MIT licence.'
  }
];

/**
 * mfdiy.app: what MFDIY is, shown on a live MFD, in the brand's Panel white (0022). The logomark
 * takes the accent of the theme the MFD wears, as it does in the app, and so do the page's
 * primary calls to action: the brand's accent, which the primary button is drawn in, becomes the
 * theme's there, with its brighter and dimmer steps for hover and press.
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
              For Star Citizen · Free · Open source
            </Text>
            <Text tagName='h1' variant='display'>
              Build your own MFD.
            </Text>
            <Text color='text.dim' tagName='p' variant='value'>
              Don’t settle for someone else’s dashboard. MFDIY turns a phone or tablet into a multi-function display for
              your ship: speed, shields, fuel and ammo, live, laid out your way. No code, no account.
            </Text>
            <Box display='flex' flexWrap='wrap' gap='3x'>
              <ButtonLink cssVariables={themedAction} reloadDocument to='/try/' variant='primary'>
                Try it in your browser
              </ButtonLink>
              {subscribeConfig ? null : <ButtonLink to={REPOSITORY}>Watch on GitHub</ButtonLink>}
            </Box>
            <Text color='text.faint' tagName='p' variant='body'>
              {subscribeConfig
                ? 'In development. The beta opens when the game’s telemetry returns.'
                : 'In development. The beta opens when the game’s telemetry returns; watch MFDIY on GitHub to hear first.'}
            </Text>
            {subscribeConfig ? <Subscribe config={subscribeConfig} /> : null}
          </Box>
          <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
            <Hero onShownChange={setShown} shown={shown} />
          </Box>
        </Box>
        <Section title='Build it without code'>
          <Text color='text.dim' tagName='p' variant='value'>
            This is the real profile editor, not a mock-up. Drag widgets onto a page, connect each one to your ship, and
            pick a theme. Try it in your browser: nothing to install, nothing to sign up for.
          </Text>
          <Box display='flex' flexWrap='wrap' gap='3x'>
            <ButtonLink reloadDocument to='/try/'>
              Try the profile editor
            </ButtonLink>
          </Box>
          <EditorStage />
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
        <Section title='Made for the cockpit'>
          <Tiles spacing='4x' tagName='ul'>
            {features.map(feature => (
              <Card key={feature.title} title={feature.title}>
                {feature.text}
              </Card>
            ))}
          </Tiles>
        </Section>
        <Section title='Make it yours'>
          <Text color='text.dim' tagName='p' variant='value'>
            Match your ship, your org or your stream. Pick a colour below and watch the MFD take it on: that’s how the
            theme editor seeds a theme of your own. Four standard themes come with MFDIY, and you choose one for each
            profile, or for each page.
          </Text>
          <SeedYourOwn />
        </Section>
        <Section title='Questions'>
          <Tiles spacing='4x' tagName='ul'>
            {questions.map(({ answer, question }) => (
              <Card key={question} title={question}>
                {answer}
              </Card>
            ))}
          </Tiles>
        </Section>
        <Section title='Try it now'>
          <Text color='text.dim' tagName='p' variant='value'>
            {subscribeConfig
              ? 'The profile editor runs in your browser today, with nothing to install. Leave your email to hear when the beta opens.'
              : 'The profile editor runs in your browser today, with nothing to install. Watch MFDIY on GitHub to hear when the beta opens.'}
          </Text>
          <Box display='flex' flexWrap='wrap' gap='3x'>
            <ButtonLink cssVariables={themedAction} reloadDocument to='/try/' variant='primary'>
              Try it in your browser
            </ButtonLink>
            {subscribeConfig ? null : <ButtonLink to={REPOSITORY}>Watch on GitHub</ButtonLink>}
          </Box>
          {subscribeConfig ? (
            <Box width={{ default: 'auto', 900: 'column' }}>
              <Subscribe config={subscribeConfig} />
            </Box>
          ) : null}
        </Section>
      </Box>
      <Divider />
      <Box paddingBlock='5x' paddingInline='5x' tagName='footer'>
        <Text color='text.faint' tagName='p' variant='body'>
          MFDIY is free and open source under the MIT licence. It’s an unofficial fan project, not affiliated with or
          endorsed by Cloud Imperium Games. Star Citizen® is a registered trademark of Cloud Imperium Rights LLC.{' '}
          <TextLink to='/privacy/'>Privacy</TextLink>
        </Text>
      </Box>
    </Box>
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
