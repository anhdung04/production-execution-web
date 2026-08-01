import type { ButtonProps } from 'antd';

import { useEffect, useState } from 'react';

import { NotificationPopup } from './index';

export function NotificationContainer({ ...restProps }: ButtonProps) {
  const [notifications, setNotifications] = useState<[]>([]);

  useEffect(() => {}, []);

  return <NotificationPopup notifications={notifications} {...restProps} />;
}
