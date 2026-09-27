import {
  ApartmentOutlined,
  BankOutlined,
  BuildOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  ClusterOutlined,
  NodeIndexOutlined,
} from '@ant-design/icons';
import { createElement, lazy } from 'react';
import { ContainerLayout } from '~/layout';
import { $t } from '~/locales';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../main-menu.order';
import {
  ORGANIZATION_FACTORY_PATH,
  ORGANIZATION_HIERARCHY_PATH,
  ORGANIZATION_PATH,
  ORGANIZATION_PRODUCTION_LINE_PATH,
  ORGANIZATION_SHIFT_CALENDAR_PATH,
  ORGANIZATION_SHIFT_PATH,
  ORGANIZATION_SITE_PATH,
  ORGANIZATION_WORK_CENTER_PATH,
} from './organization.path';

const OrganizationHierarchyView = lazy(
  () => import('~/views/main/organization/hierarchy'),
);
const SiteView = lazy(() => import('~/views/main/organization/site'));
const FactoryView = lazy(() => import('~/views/main/organization/factory'));
const ProductionLineView = lazy(
  () => import('~/views/main/organization/production-line'),
);
const WorkCenterView = lazy(
  () => import('~/views/main/organization/work-center'),
);
const ShiftView = lazy(() => import('~/views/main/organization/shift'));
const ShiftCalendarView = lazy(
  () => import('~/views/main/organization/shift-calendar'),
);

const routes: AppRouteRecordRaw[] = [
  {
    path: ORGANIZATION_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.ORGANIZATION,
      title: $t('common.menu.organization'),
      icon: createElement(ApartmentOutlined),
    },
    children: [
      {
        path: ORGANIZATION_HIERARCHY_PATH,
        Component: OrganizationHierarchyView,
        handle: {
          title: $t('common.menu.organizationHierarchy'),
          icon: createElement(ClusterOutlined),
        },
      },
      {
        path: ORGANIZATION_SITE_PATH,
        Component: SiteView,
        handle: {
          title: $t('common.menu.sites'),
          icon: createElement(BankOutlined),
        },
      },
      {
        path: ORGANIZATION_FACTORY_PATH,
        Component: FactoryView,
        handle: {
          title: $t('common.menu.factories'),
          icon: createElement(BuildOutlined),
        },
      },
      {
        path: ORGANIZATION_PRODUCTION_LINE_PATH,
        Component: ProductionLineView,
        handle: {
          title: $t('common.menu.productionLines'),
          icon: createElement(NodeIndexOutlined),
        },
      },
      {
        path: ORGANIZATION_WORK_CENTER_PATH,
        Component: WorkCenterView,
        handle: {
          title: $t('common.menu.workCenters'),
          icon: createElement(ApartmentOutlined),
        },
      },
      {
        path: ORGANIZATION_SHIFT_PATH,
        Component: ShiftView,
        handle: {
          title: $t('common.menu.shifts'),
          icon: createElement(ClockCircleOutlined),
        },
      },
      {
        path: ORGANIZATION_SHIFT_CALENDAR_PATH,
        Component: ShiftCalendarView,
        handle: {
          title: $t('common.menu.shiftCalendars'),
          icon: createElement(CalendarOutlined),
        },
      },
    ],
  },
];

export default routes;
