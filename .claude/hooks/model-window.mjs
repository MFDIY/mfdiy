/**
 * Claude Code's SessionStart and PostModelSwitch hook (`.claude/settings.json`). Warns when the session's
 * model runs with less than a 1M-token context window, the smallest MFDIY's context is sized for (the
 * edit-context skill, section 4). Always exits 0.
 *
 * No hook is told the window, so it's judged from the model's id: Opus 4.7, Sonnet 5 and Haiku 5.5 and
 * later run with 1M by default, earlier ones with 200k unless their id ends in `[1m]`, and
 * `CLAUDE_CODE_DISABLE_1M_CONTEXT` holds every model to 200k. An id it doesn't recognise counts as large,
 * so it never warns without cause.
 */
import { readFileSync } from 'node:fs';

const FIRST_1M = { haiku: 505, opus: 407, sonnet: 500 };

const smallWindow = model => {
  if (typeof model !== 'string' || model === '') return false;
  if (/^(1|true)$/i.test(process.env.CLAUDE_CODE_DISABLE_1M_CONTEXT ?? '')) return true;
  if (/\[1m\]/i.test(model)) return false;
  if (/claude-\d+(-\d)?-(opus|sonnet|haiku)/.test(model)) return true;
  const named = /claude-(opus|sonnet|haiku)-(\d+)(?:-(\d{1,2}))?(?!\d)/.exec(model);
  if (!named) return false;
  const [, family, major, minor = '0'] = named;
  return Number(major) * 100 + Number(minor) < FIRST_1M[family];
};

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const model = input.hook_event_name === 'PostModelSwitch' ? input.to_model : input.model;
  if (smallWindow(model)) {
    const warning =
      `This session runs on \`${model}\`, with less than a 1M-token context window. MFDIY's context is ` +
      'sized for 1M-token models (Opus 4.7, Sonnet 5, Haiku 5.5 or later), and contributions made with ' +
      "smaller ones aren't accepted yet: switch with `/model`.";
    const note = `${warning} Tell the person before starting any work.`;
    console.log(
      input.hook_event_name === 'PostModelSwitch'
        ? JSON.stringify({
            hookSpecificOutput: { additionalContext: note, hookEventName: 'PostModelSwitch' },
            systemMessage: warning
          })
        : note
    );
  }
} catch {
  // A hook that can't read its input says nothing rather than get in the way.
}
