import '@mfdiy/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { SocialCard } from './SocialCard.js';

// Not part of the built site: `npm run social-card -w @mfdiy/site` photographs this page.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SocialCard theme={new URLSearchParams(location.search).get('theme') ?? 'cherenkov'} />
  </StrictMode>
);
