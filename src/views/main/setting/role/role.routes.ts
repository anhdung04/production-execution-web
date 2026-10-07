import { createElement, lazy } from 'react';
import { SafetyCertificateOutlined, CrownOutlined } from '@ant-design/icons';
import { ContainerLayout } from '~/layout';
import type { AppRouteRecordRaw } from '~/router/types';
import { MAIN_MENU_ORDER } from '../../main-menu.order';

const RoleManagementView = lazy(() => import('~/views/main/setting/role'));

export const SETTING_PATH = '/setting';
export const SETTING_ROLE_PATH = `${SETTING_PATH}/role`;

const routes: AppRouteRecordRaw[] = [
  {
    path: SETTING_PATH,
    Component: ContainerLayout,
    handle: {
      order: MAIN_MENU_ORDER.ROUTE_NEST + 10,
      title: 'Quản Trị Hệ Thống',
      icon: createElement(CrownOutlined),
    },
    children: [
      {
        path: SETTING_ROLE_PATH,
        Component: RoleManagementView,
        handle: {
          title: 'Vai Trò & Quyền Hạn',
          icon: createElement(SafetyCertificateOutlined),
        },
      },
    ],
  },
];

export default routes;
