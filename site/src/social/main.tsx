import '@mfdiy/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { backgrounds, SocialCard } from './SocialCard.js';

const query = new URLSearchParams(location.search);
const background = backgrounds.find(candidate => candidate === query.get('background')) ?? 'theme';

// Not part of the built site: `npm run social-card -w @mfdiy/site` photographs this page.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SocialCard background={background} theme={query.get('theme') ?? 'cherenkov'} />
  </StrictMode>
);
