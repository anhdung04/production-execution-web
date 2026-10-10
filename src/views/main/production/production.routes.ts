import { CalendarOutlined, ProfileOutlined, ScheduleOutlined } from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import { PRODUCTION_ORDERS_PATH, PRODUCTION_ROOT_PATH, PRODUCTION_SCHEDULING_PATH } from './production.path';

const OrdersView = lazy(() => import('~/views/main/production/orders'));
const SchedulingView = lazy(() => import('~/views/main/production/scheduling'));

const routes: AppRouteRecordRaw[] = [
  {
    path: PRODUCTION_ROOT_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.PRODUCTION,
      title: $t('production.title'),
      icon: createElement(ScheduleOutlined),
    },
    children: [
      {
        path: PRODUCTION_ORDERS_PATH,
        Component: OrdersView,
        handle: {
          title: $t('production.orders.title'),
          icon: createElement(ProfileOutlined),
        },
      },
      {
        path: PRODUCTION_SCHEDULING_PATH,
        Component: SchedulingView,
        handle: {
          title: $t('production.scheduling.title'),
          icon: createElement(CalendarOutlined),
        },
      },
    ],
  },
];

export default routes;
