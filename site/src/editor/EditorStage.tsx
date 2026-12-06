import { Box } from '@mfdiy/ui/components';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import * as styles from './PlayedEditor.css.js';

const EditorShowcase = lazy(() => import('./PlayedEditor.js'));

/** How far ahead of the view the editor starts loading, so it's ready as it scrolls in. */
const AHEAD = '600px';

/**
 * Where the landing page plays the profile editor. The editor is loaded only as this nears the
 * view, so it never slows down the hero; until then, an empty stage holds its place.
 */
export function EditorStage() {
  const placeRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const place = placeRef.current;

    if (!place || near) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNear(true);
        }
      },
      { rootMargin: AHEAD }
    );

    observer.observe(place);

    return () => observer.disconnect();
  }, [near]);

  const empty = <Box className={styles.stage} width='full' />;

  return (
    <Box borderColor='line' borderStyle='solid' borderWidth='hairline' ref={placeRef} width='full'>
      {near ? (
        <Suspense fallback={empty}>
          <EditorShowcase />
        </Suspense>
      ) : (
        empty
      )}
    </Box>
  );
}
