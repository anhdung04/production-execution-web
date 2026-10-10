import { createElement, lazy } from 'react';
import { Navigate } from 'react-router';
import { HomeOutlined } from '@ant-design/icons';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '~/views/main/main-menu.order';
import { HOME_PATH } from './home.path';

const Home = lazy(() => import('~/views/main/home'));

const RootRedirect = () => createElement(Navigate, { to: HOME_PATH, replace: true });

const routes: AppRouteRecordRaw[] = [
  {
    index: true,
    Component: RootRedirect,
    handle: {
      title: $t('common.menu.home'),
      hideInMenu: true,
    },
  },
  {
    path: HOME_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.HOME,
      title: $t('common.menu.home'),
      icon: createElement(HomeOutlined),
    },
    children: [
      {
        index: true,
        Component: Home,
        handle: {
          title: $t('common.menu.home'),
          icon: createElement(HomeOutlined),
        },
      },
    ],
  },
];

export default routes;
