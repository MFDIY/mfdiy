import '@mfdiy/ui';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';

import { Landing } from './Landing.js';

const Privacy = lazy(async () => ({ default: (await import('./privacy/Privacy.js')).Privacy }));
const TryEditor = lazy(async () => ({ default: (await import('./editor/TryEditor.js')).TryEditor }));

// The brand's links are router links (`@mfdiy/ui`), so the pages sit in a router of their own. Each
// page has its own HTML (`index.html`, `try/index.html`, `privacy/index.html`), so GitHub Pages serves both addresses.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Landing />} index />
        <Route
          element={
            <Suspense>
              <TryEditor />
            </Suspense>
          }
          path='try'
        />
        <Route
          element={
            <Suspense>
              <Privacy />
            </Suspense>
          }
          path='privacy'
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
