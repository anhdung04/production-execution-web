import type { ButtonProps, MenuProps } from 'antd';

import { UserCircleIcon } from '~/assets/icons';
import { BasicButton } from '~/components';

import { cn, isWindowsOs } from '~/utils';

import { LogoutOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useKeyPress } from 'ahooks';
import { Avatar, Dropdown, Space, Tag } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useAccess } from '~/hooks';
import { ROLE_METADATA } from '~/common/enums/role.enum';

export function UserMenu({ ...restProps }: ButtonProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { activeRole, user } = useAccess();

  const altView = useMemo(() => (isWindowsOs() ? 'Alt' : '⌥'), [isWindowsOs]);
  const roleMeta = ROLE_METADATA[activeRole];

  const items: MenuProps['items'] = [
    {
      label: (
        <div style={{ padding: '4px 0' }}>
          <div style={{ fontWeight: 600 }}>{user?.fullName || user?.sub || 'MES User'}</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>{user?.email || 'admin@mes.local'}</div>
          <Tag color={roleMeta?.color || 'blue'} style={{ marginTop: 4 }}>
            {roleMeta?.badgeText || activeRole}
          </Tag>
        </div>
      ),
      key: 'user-info',
      disabled: true,
    },
    {
      type: 'divider',
    },
    {
      label: 'Quản Lý Vai Trò & Quyền Hạn',
      key: 'role-permission',
      icon: <SafetyCertificateOutlined />,
      onClick: () => navigate('/setting/role'),
    },
    {
      label: t('common.menu.personalCenter'),
      key: 'personal-center',
      icon: <UserCircleIcon />,
      extra: `${altView}P`,
      onClick: () => navigate('/personal-center/my-profile'),
    },
    {
      type: 'divider',
    },
    {
      label: t('authority.logout'),
      key: 'logout',
      icon: <LogoutOutlined />,
      extra: `${altView}Q`,
      onClick: async () => {
        const { useAccountStore } = await import('~/store/account.store');
        await useAccountStore.getState().logout();
      },
    },
  ];

  useKeyPress(['alt.P'], () => {
    navigate('/personal-center/my-profile');
  });

  return (
    <Dropdown menu={{ items }} arrow={false} placement="bottomRight" trigger={['click']}>
      <BasicButton type="text" {...restProps} className={cn(restProps.className, 'rounded-full px-2')}>
        <Space size={6} align="center">
          <Avatar src="" style={{ backgroundColor: '#1677ff' }}>
            {activeRole ? activeRole.charAt(4) : 'U'}
          </Avatar>
          <Tag color={roleMeta?.color || 'blue'} style={{ margin: 0, fontSize: 11 }}>
            {roleMeta?.badgeText || activeRole}
          </Tag>
        </Space>
      </BasicButton>
    </Dropdown>
  );
}
