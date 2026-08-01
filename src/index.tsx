import { TanstackQuery } from '~/components';
import { setupI18n } from '~/locales';
import { hideLoading, setupLoading } from '~/plugins';

// import { StrictMode } from "react";
import { createRoot } from 'react-dom/client';

import App from './app';
import './styles/index.css';

async function setupApp() {
  setupI18n();

  // App Loading
  setupLoading();

  const rootElement = document.getElementById('root');
  if (!rootElement) {
    return;
  }
  const root = createRoot(rootElement);

  root.render(
    // <StrictMode>
    <TanstackQuery>
      <App />
    </TanstackQuery>,
    // </StrictMode>,
  );

  // Thực tế thì xoá setTimeout này đi
  setTimeout(() => {
    hideLoading();
  }, 1000);
}

setupApp();
