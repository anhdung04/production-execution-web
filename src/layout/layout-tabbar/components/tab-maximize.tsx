import { BasicButton } from '~/components';
import { useTabsStore } from '~/store';
import { cn } from '~/utils';

import { FullscreenExitOutlined, FullscreenOutlined } from '@ant-design/icons';
import { useShallow } from 'zustand/shallow';

interface TabMaximizeProps {
  className?: string;
}

export function TabMaximize({ className }: TabMaximizeProps) {
  const { isMaximize } = useTabsStore(useShallow(state => ({ isMaximize: state.isMaximize })));
  const { toggleMaximize } = useTabsStore(useShallow(state => ({ toggleMaximize: state.toggleMaximize })));

  const onClick = () => {
    toggleMaximize(!isMaximize);
  };

  return (
    <BasicButton
      className={cn(className)}
      type="text"
      size="middle"
      icon={isMaximize ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
      onClick={onClick}
    />
  );
}
