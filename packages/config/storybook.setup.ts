import { afterEach, expect, inject } from 'vitest';
import { page } from 'vitest/browser';

/**
 * Screenshots every story after it has rendered and played (ADR-0043). In CI, compares it with its
 * Linux baseline; elsewhere, where no baseline would hold, saves it to the package's
 * `.vitest/screenshots/` to look at. Stories, or whole files, opt out with the `!visual` tag;
 * previews add `visual` to all.
 */
afterEach(async context => {
  const story = (context as { story?: { tags: readonly string[] } }).story;

  if (story?.tags.includes('visual') && context.task.result?.state !== 'fail') {
    // Bundled fonts swap in when loaded; a screenshot taken before that would show the fallback.
    await document.fonts.ready;
    const screenshots = inject('screenshots');
    if (screenshots === 'compare') {
      await expect(page.elementLocator(document.body)).toMatchScreenshot();
    } else {
      const name = context.task.name.replace(/[^\w-]+/g, '-');
      await page.screenshot({ element: document.body, path: `${screenshots}/${context.task.file.name}/${name}.png` });
    }
  }
});
