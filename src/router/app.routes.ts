import { ascending } from '~/router/utils';
import { traverseTreeValues } from '~/utils';
import { LOGIN_PATH } from '~/views/@core/core.path';
import { coreRoutes } from '~/views/@core/core.routes';
import { mainRoutes } from '~/views/main/main.routes';
import { publicRoutes } from '~/views/public/public.routes';

/**
 * Basic route list, composed of all routes, will always exist in the system
 */
const baseRoutes = ascending([...coreRoutes, ...publicRoutes, ...mainRoutes]);

/** Permission route list, including main routes and public routes */
const accessRoutes = [...mainRoutes];

/**
 * Route whitelist 1. No permission verification, 2. Will not trigger requests, such as user information API
 * @example "privacy-policy", "terms-of-service", etc.
 */
const whiteRouteNames = [
  LOGIN_PATH,
  ...traverseTreeValues(publicRoutes, route => route.path),
  ...traverseTreeValues(mainRoutes, route => route.path),
];

export { accessRoutes, baseRoutes, whiteRouteNames };
