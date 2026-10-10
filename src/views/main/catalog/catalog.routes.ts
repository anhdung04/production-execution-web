import { BookOutlined, DeploymentUnitOutlined, FileTextOutlined, ToolOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { CATALOG_ITEMS_PATH, CATALOG_RECIPES_PATH, CATALOG_RESOURCES_PATH, CATALOG_ROOT_PATH } from './catalog.path';

const ItemsView = lazy(() => import('~/views/main/catalog/items'));
const RecipesView = lazy(() => import('~/views/main/catalog/recipes'));
const ResourcesView = lazy(() => import('~/views/main/catalog/resources'));

const routes: AppRouteRecordRaw[] = [
  {
    path: CATALOG_ROOT_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.CATALOG,
      title: $t('catalog.title'),
      icon: createElement(BookOutlined),
    },
    children: [
      {
        path: CATALOG_ITEMS_PATH,
        Component: ItemsView,
        handle: {
          title: $t('catalog.items.title'),
          icon: createElement(DeploymentUnitOutlined),
        },
      },
      {
        path: CATALOG_RECIPES_PATH,
        Component: RecipesView,
        handle: {
          title: $t('catalog.recipes.title'),
          icon: createElement(FileTextOutlined),
        },
      },
      {
        path: CATALOG_RESOURCES_PATH,
        Component: ResourcesView,
        handle: {
          title: $t('catalog.resources.title'),
          icon: createElement(ToolOutlined),
        },
      },
    ],
  },
];

export default routes;
