# Story pitfalls

Read before writing a `play` function, or when a story test fails in a way the code doesn't explain.

- **Hit areas.** `userEvent.click(element)` fires at that element, skipping the browser's hit
  testing. To test what a press at a point reaches (a label stretched over a row), click
  `document.elementFromPoint(x, y)`. See Switch's Toggling story.
- **Keyboard in lists.** Base UI highlights items a moment after opening; wait for
  `data-highlighted` on the expected item before the next key, or the test flakes under load.
- **Positions right after rendering.** A `play` function starts before the first frame, while
  anything sized by a ResizeObserver (the canvas fitting its page, `PanelLayout`'s sidebars) may
  still change in that frame. Measure for clicks and drags only once the element holds still
  across frames, reading from the first frame on: a frame's ResizeObserver runs after its
  `requestAnimationFrame` callbacks. See `gridOf` in `PageEditor.stories.tsx`.
- **A failure that only shows in a full run** often needs a cold Vite cache: delete
  `node_modules/.vite` in the package (and the root's) before each run to reproduce it, and log
  with `--silent=false` to see a passing story's console.
- **Motion.** Story tests run with reduced motion, so components must honour
  `prefers-reduced-motion` for their screenshots to be stable.
- **Paths before `--update`.** Vitest's `--update` takes an optional value (`new`, `all`), so in
  `--update <path>` the path is read as that value: the whole package runs and every differing
  baseline is overwritten. Put the paths first
  (`-- src/components/Tabs src/components/Menu --update`), and check `git status` for the baselines
  you expected.
- **Stale styles.** Vitest's on-disk module cache is off in the shared projects
  (`packages/config/vitest.ts`), because a `.css.ts` is evaluated with what it imports. Leave it
  off; if styles ever look stale in Node tests, delete `node_modules/.vitest-cache`.
