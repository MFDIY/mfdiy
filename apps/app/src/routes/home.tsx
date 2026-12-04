import { AppHeader } from '@mfdiy/builder';
import { Stack, Text } from '@mfdiy/ui/components';
import { Outlet, useLocation, useNavigate } from 'react-router';

import { HeaderLayout } from '../layout/HeaderLayout.js';
import { homeTabs } from '../paths.js';
import { useConnection } from '../telemetry/TelemetryProvider.js';

const statusText = {
  connecting: 'Connecting to the bridge…',
  open: 'Connected',
  closed: 'Not connected. Is the bridge running?',
  incompatible: 'This bridge runs a different protocol version. Update MFDIY.'
} as const;

/** The home page: the player's profiles and themes, a tab each, at an address each. */
export default function Home() {
  const { status, hello } = useConnection();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <HeaderLayout
      header={
        <AppHeader
          onConnect={() => void navigate('/connect')}
          tabs={{
            items: homeTabs,
            label: 'Home',
            onValueChange: path => void navigate(path),
            value: location.pathname
          }}
        />
      }
    >
      <Stack spacing='5x'>
        <Text variant='body'>Build your MFD. No code required.</Text>
        <Text color='text.dim' role='status' variant='body'>
          {status === 'open' && hello
            ? `${hello.source === 'simulator' ? 'Simulating' : 'Connected to'} ${hello.game.name}`
            : statusText[status]}
        </Text>
        <Outlet />
      </Stack>
    </HeaderLayout>
  );
}
