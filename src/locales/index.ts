import type { InitOptions } from 'i18next';

import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { getEnUsLang, getViVnLang } from './helper';

export * from './t';

export type LanguageType = 'en-US' | 'vi-VN';

export const ANT_DESIGN_LOCALE = {
  'en-US': enUS,
  'vi-VN': viVN,
};

export const i18nResources = {
  'en-US': {
    translation: getEnUsLang(),
  },
  'vi-VN': {
    translation: getViVnLang(),
  },
};

export const i18nInitOptions: InitOptions = {
  lng: 'vi-VN',
  resources: i18nResources,
  saveMissing: import.meta.env.DEV,
  missingKeyHandler: async (languages, namespace, translationKey) => {
    if (import.meta.env.PROD) {
      return;
    }
    const currentLanguage = i18next.language;
    if (!['404'].includes(translationKey)) {
      console.warn(`[i18n] Not found '${translationKey}' key in '${currentLanguage}' locale messages.`);
      return translationKey;
    }
  },
};

export const i18n = i18next.use(initReactI18next);

export function setupI18n() {
  i18n.init(i18nInitOptions);
  /**
   * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang
   */
  i18next.on('languageChanged', lng => {
    document.documentElement.lang = lng;
  });
}
