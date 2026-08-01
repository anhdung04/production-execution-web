import type { MenuProps } from 'antd';

import { BasicButton } from '~/components';
import { cn } from '~/utils';

import { DownOutlined } from '@ant-design/icons';
import { Dropdown } from 'antd';
import { useState } from 'react';

import { useDropdownMenu } from '../hooks/use-dropdown-menu';

interface TabOptionsProps {
  activeKey: string;
  className?: string;
}

export function TabOptions({ activeKey, className }: TabOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, onClickMenu] = useDropdownMenu();

  const onOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  const onClick: MenuProps['onClick'] = ({ key }) => {
    onClickMenu(key, activeKey);
    setIsOpen(false);
  };

  return (
    <Dropdown trigger={['click']} menu={{ items: items(activeKey), onClick }} open={isOpen} onOpenChange={onOpenChange}>
      <BasicButton className={cn(className)} size="middle" type="text" icon={<DownOutlined />} />
    </Dropdown>
  );
}
