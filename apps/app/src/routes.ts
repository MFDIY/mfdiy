import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  layout('routes/home.tsx', [index('routes/profiles.tsx'), route('themes', 'routes/themes.tsx')]),
  route('connect', 'routes/connect.tsx'),
  route('profile/:id', 'routes/profile.tsx'),
  route('theme/:id', 'routes/theme.tsx')
] satisfies RouteConfig;
