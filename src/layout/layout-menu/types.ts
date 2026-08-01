export interface MenuItemType {
  key: string;

  label: React.ReactNode;

  children?: MenuItemType[];

  icon?: React.ReactNode;

  disabled?: boolean;
}
