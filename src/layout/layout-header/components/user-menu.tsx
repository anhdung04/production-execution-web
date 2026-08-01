import type { ButtonProps, MenuProps } from 'antd';

import { UserCircleIcon } from '~/assets/icons';
import { BasicButton } from '~/components';

import { cn, isWindowsOs } from '~/utils';

import { LogoutOutlined } from '@ant-design/icons';
import { useKeyPress } from 'ahooks';
import { Avatar, Dropdown } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

export function UserMenu({ ...restProps }: ButtonProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const altView = useMemo(() => (isWindowsOs() ? 'Alt' : '⌥'), [isWindowsOs]);
  const items: MenuProps['items'] = [
    {
      label: t('common.menu.personalCenter'),
      key: 'personal-center',
      icon: <UserCircleIcon />,
      extra: `${altView}P`,
    },
    {
      label: t('authority.logout'),
      key: 'logout',
      icon: <LogoutOutlined />,
      extra: `${altView}Q`,
    },
  ];

  useKeyPress(['alt.P'], () => {
    navigate('/personal-center/my-profile');
  });

  return (
    <Dropdown menu={{ items }} arrow={false} placement="bottomRight" trigger={['click']}>
      <BasicButton type="text" {...restProps} className={cn(restProps.className, 'rounded-full px-1')}>
        <Avatar src="" />
      </BasicButton>
    </Dropdown>
  );
}
