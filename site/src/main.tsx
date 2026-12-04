import '@mfdiy/ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import { Landing } from './Landing.js';

// The brand's links are router links (`@mfdiy/ui`), so the page sits in a router of its own.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Landing />
    </BrowserRouter>
  </StrictMode>
);
