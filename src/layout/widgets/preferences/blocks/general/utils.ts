// import type { TFunction } from "i18next";

export const getLanguageItems: () => any = () => {
  // t: TFunction<"translation", undefined>,
  return [
    {
      label: 'English',
      // Menu
      key: 'en-US',
      // Select
      value: 'en-US',
    },
    {
      label: 'Tiếng Việt',
      // Menu
      key: 'vi-VN',
      // Select
      value: 'vi-VN',
    },
  ];
};
