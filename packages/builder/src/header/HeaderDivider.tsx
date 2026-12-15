import { Box } from '@mfdiy/ui/components';

/** A hairline as tall as a header's row, hugging what's beside it (builder/profile-editor.md). */
export function HeaderDivider() {
  return (
    <Box borderLeftColor='line' borderLeftStyle='solid' borderLeftWidth='hairline' flexShrink='0' height='control' />
  );
}
