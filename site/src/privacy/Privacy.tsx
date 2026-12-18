import type { ReactNode } from 'react';

import { Box, Text, TextLink } from '@mfdiy/ui/components';

import * as styles from '../Landing.css.js';
import { SiteHeader } from '../header/SiteHeader.js';

/**
 * Where players write about their data: the project's, so the maintainer's name stays out of it
 * (ADR-0049). It forwards by Cloudflare's email routing, set up outside the repository.
 */
export const PRIVACY_EMAIL = 'privacy@mfdiy.app';

/**
 * mfdiy.app/privacy/: what the landing page's beta signup collects, why, who handles it and how to
 * have it removed (ADR-0049), in the brand's Panel white (design/brand.md).
 */
export function Privacy() {
  return (
    <Box display='flex' flexDirection='column' minHeight='viewport'>
      <SiteHeader>
        <TextLink to='/'>Back to mfdiy.app</TextLink>
      </SiteHeader>
      <Box
        alignItems='center'
        display='flex'
        flexDirection='column'
        flexGrow='1'
        isolation='isolate'
        paddingBlock='7x'
        paddingInline='5x'
        tagName='main'
      >
        <Box display='flex' flexDirection='column' gap='7x' maxWidth='columns' width='full'>
          <Box display='flex' flexDirection='column' gap='4x'>
            <Text tagName='h1' variant='display'>
              Privacy
            </Text>
            <Paragraph>
              MFDIY collects nothing while you use it: the bridge and your MFDs run on your PC and your home network,
              and nothing they do is sent to MFDIY. This website asks for one thing, and only if you give it: your email
              address, to hear when the beta opens.
            </Paragraph>
          </Box>
          <Part title='Your email address'>
            <Paragraph>
              It’s used to send you one email to confirm it, then news of the beta, and nothing else. It’s never sold or
              shared. MFDIY keeps it on the basis of your consent, which you give by confirming.
            </Paragraph>
            <Paragraph>
              Until you confirm, it isn’t added to any list. Once you have, it’s kept until you unsubscribe or ask for
              it to be removed.
            </Paragraph>
          </Part>
          <Part title='Who handles it'>
            <Paragraph>
              Two services handle your address on MFDIY’s behalf. Resend (Resend, Inc., in the United States) keeps the
              list and sends the emails, and keeps a record of each email it sends:{' '}
              <TextLink to='https://resend.com/legal/privacy-policy'>Resend’s privacy policy</TextLink>. Cloudflare
              (Cloudflare, Inc., in the United States) runs the signup, and its Turnstile checks that you’re a person by
              looking at your browser and connection; MFDIY gets only a yes or a no:{' '}
              <TextLink to='https://www.cloudflare.com/privacypolicy/'>Cloudflare’s privacy policy</TextLink>.
            </Paragraph>
          </Part>
          <Part title='This website'>
            <Paragraph>
              mfdiy.app sets no cookies and has no analytics. Turnstile loads only once you start typing your address.
              GitHub hosts the website and may log visitors’ IP addresses to keep it secure:{' '}
              <TextLink to='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'>
                GitHub’s privacy statement
              </TextLink>
              .
            </Paragraph>
          </Part>
          <Part title='Your rights'>
            <Paragraph>
              Unsubscribe any time with the link at the bottom of every email. To see, correct or delete what MFDIY
              keeps about you, write to <TextLink to={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</TextLink>. You can
              also complain to the data protection authority where you live.
            </Paragraph>
          </Part>
          <Part title='Who decides'>
            <Paragraph>
              MFDIY is a free, open-source fan project, and its maintainer decides what happens to the list. Write to{' '}
              <TextLink to={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</TextLink> with any question about it.
            </Paragraph>
          </Part>
          <Text color='text.faint' tagName='p' variant='body'>
            Last changed 7 December 2026.
          </Text>
        </Box>
      </Box>
    </Box>
  );
}

function Part({ children, title }: { children: ReactNode; title: string }) {
  return (
    <Box display='flex' flexDirection='column' gap='4x' tagName='section'>
      <Text className={styles.sectionHeading} tagName='h2'>
        {title}
      </Text>
      {children}
    </Box>
  );
}

function Paragraph({ children }: { children: ReactNode }) {
  return (
    <Text color='text.dim' tagName='p' variant='value'>
      {children}
    </Text>
  );
}
