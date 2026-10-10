import type { AppRouteRecordRaw } from '~/router/types';

/**
 * Flatten routes into an object where keys are route paths and values are route objects
 */

export function flattenRoutes(routes: AppRouteRecordRaw[]) {
  const result: Record<string, AppRouteRecordRaw> = {};

  function traverse(items: AppRouteRecordRaw[], parent?: AppRouteRecordRaw) {
    if (!items || !Array.isArray(items)) {
      return;
    }
    items.forEach(item => {
      if (!item) return;
      if (item.index && parent?.path) {
        result[`${parent.path}/`] = item;
      }
      if (item.path) {
        result[item.path] = item;
      }
      if (item.children && item.children.length > 0) {
        traverse(item.children, item);
      }
    });
  }

  traverse(routes);
  return result;
}
