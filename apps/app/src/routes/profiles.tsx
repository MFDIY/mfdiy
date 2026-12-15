import type { ProfileState } from './profile.js';
import type { DocumentSummary } from '@mfdiy/schema';

import { createBlankDocument } from '@mfdiy/schema';
import { Button, ButtonLink, Inline, Stack, Surface, Text } from '@mfdiy/ui/components';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useDocumentRequest, useLibrary } from '../documents/DocumentsProvider.js';
import { NewProfileDialog } from '../documents/NewProfileDialog.js';
import { ProfileDialog } from '../documents/ProfileDialog.js';
import { profilePath } from '../paths.js';
import { useConnection } from '../telemetry/TelemetryProvider.js';

/** The home page's Profiles tab, at `/`: every profile saved on the bridge (app/saving-profiles.md). */
export default function Profiles() {
  const { status, hello } = useConnection();
  const library = useLibrary();
  const request = useDocumentRequest();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const profiles = library?.toSorted((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const openProfile = profiles?.find(profile => profile.id === openId);

  return (
    <>
      <Stack spacing='5x'>
        <Inline alignItems='center' justifyContent='space-between' spacing='4x'>
          <Text tagName='h1' variant='heading'>
            Profiles
          </Text>
          <Button disabled={status !== 'open'} onClick={() => setCreating(true)} variant='primary'>
            New
          </Button>
        </Inline>
        {profiles?.length === 0 ? <Text variant='body'>No profiles yet.</Text> : null}
        {profiles?.map(profile => (
          <ProfileCard key={profile.id} onMore={() => setOpenId(profile.id)} profile={profile} />
        ))}
      </Stack>
      {creating && hello ? (
        <NewProfileDialog
          onClose={() => setCreating(false)}
          onDone={id => void navigate(profilePath(id), { state: { edit: true } satisfies ProfileState })}
          onSubmit={(shape, theme) =>
            request({
              type: 'document-create',
              document: createBlankDocument('New profile', hello.game.id, shape),
              ...(theme ? { themes: { profile: theme } } : {})
            })
          }
        />
      ) : null}
      {openProfile ? (
        <ProfileDialog key={openProfile.id} onClose={() => setOpenId(null)} profile={openProfile} />
      ) : null}
    </>
  );
}

function ProfileCard({ onMore, profile }: { onMore: () => void; profile: DocumentSummary }) {
  return (
    <Surface elevation='raised' padding='4x' tagName='article'>
      <Inline alignItems='center' justifyContent='space-between' spacing='4x'>
        <Stack spacing='2x'>
          <Text tagName='h2' variant='heading'>
            {profile.name}
          </Text>
          <Text color='text.dim' variant='body'>
            {profile.pageCount} {profile.pageCount === 1 ? 'page' : 'pages'}
          </Text>
        </Stack>
        <Inline spacing='3x'>
          <ButtonLink to={profilePath(profile.id)}>Open</ButtonLink>
          <Button aria-label={`More for ${profile.name}`} onClick={onMore} variant='quiet'>
            …
          </Button>
        </Inline>
      </Inline>
    </Surface>
  );
}
