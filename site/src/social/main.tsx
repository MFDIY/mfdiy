import '@mfdiy/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { layouts, SocialCard } from './SocialCard.js';

const query = new URLSearchParams(location.search);
const layout = layouts.find(candidate => candidate === query.get('layout')) ?? 'brand';

// Not part of the built site: `npm run social-card -w @mfdiy/site` photographs this page.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SocialCard
      layout={layout}
      page={query.get('page') ?? 'flight'}
      seconds={Number(query.get('seconds') ?? 21)}
      theme={query.get('theme') ?? 'cherenkov'}
    />
  </StrictMode>
);
