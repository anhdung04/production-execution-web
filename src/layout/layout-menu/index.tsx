import type { MenuProps } from 'antd';
import type { MenuItemType } from './types';

import { useDeviceType, usePreferences } from '~/hooks';

import { Menu } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useMatches } from 'react-router';

import { findChildrenLen } from './utils';

interface LayoutMenuProps {
  mode?: MenuProps['mode'];
  autoOpenMenu?: boolean;
  menus?: MenuItemType[];
  handleMenuSelect?: (key: string, mode: MenuProps['mode']) => void;
}

const emptyArray: MenuItemType[] = [];
export default function LayoutMenu({
  mode = 'inline',
  autoOpenMenu,
  handleMenuSelect,
  menus = emptyArray,
}: LayoutMenuProps) {
  const matches = useMatches();
  const { sidebarCollapsed, sidebarTheme, isDark } = usePreferences();
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const { isMobile } = useDeviceType();

  const getSelectedKeys = useMemo(() => matches.map(item => item.id), [matches]);

  const menuInlineCollapsedProp = useMemo(() => {
    /* inlineCollapsed 只在 inline 模式可用 */
    if (mode === 'inline') {
      return { inlineCollapsed: isMobile ? false : sidebarCollapsed };
    }
    return {};
  }, [mode, isMobile, sidebarCollapsed]);

  const handleOpenChange: MenuProps['onOpenChange'] = keys => {
    // eslint-disable-next-line unicorn/prefer-includes
    const latestOpenKey = keys.find(key => openKeys.indexOf(key) === -1);
    const isExistChildren = latestOpenKey ? findChildrenLen(menus, latestOpenKey) : false;
    setOpenKeys(() => {
      if (isExistChildren) {
        return latestOpenKey ? [latestOpenKey] : [];
      }
      return keys;
    });
  };

  const menuOpenProps = useMemo(() => {
    if (autoOpenMenu) {
      return {
        openKeys,
        onOpenChange: handleOpenChange,
      };
    }
    return {};
  }, [autoOpenMenu, openKeys]);

  useEffect(() => {
    if (!sidebarCollapsed) {
      setOpenKeys(matches.map(item => item.id));
    }
  }, [matches]);

  return (
    <Menu
      className="!border-none min-w-0 flex-auto"
      inlineIndent={16}
      {...menuInlineCollapsedProp}
      style={{ height: isMobile ? '100%' : 'initial' }}
      mode={mode}
      theme={isDark ? 'dark' : sidebarTheme}
      items={menus as any}
      {...menuOpenProps}
      selectedKeys={getSelectedKeys}
      onClick={({ key }) => handleMenuSelect?.(key, mode)}
    />
  );
}
