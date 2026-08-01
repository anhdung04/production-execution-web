import { PageError } from '~/components';
import { usePreferences } from '~/hooks';

import { NProgress, toggleHtmlClass } from '~/utils';

import { useEffect } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useMatches } from 'react-router';

export default function LayoutRoot() {
  const matches = useMatches();
  const { t } = useTranslation();
  const location = useLocation();
  const { language, isDark, enableDynamicTitle } = usePreferences();

  /* document title */
  useEffect(() => {}, [enableDynamicTitle, language, location, matches, t]);

  /* tailwind theme */
  useEffect(() => {
    if (isDark) {
      toggleHtmlClass('dark').add();
    } else {
      toggleHtmlClass('dark').remove();
    }
  }, [isDark]);

  useEffect(() => {
    NProgress.done();
  }, [location.pathname]);

  return (
    <ErrorBoundary FallbackComponent={PageError}>
      {/* Layout root */}
      {/* Khai báo Auth layout ngoài outlet  */}
      <Outlet />
    </ErrorBoundary>
  );
}
