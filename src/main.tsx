import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { LanguageProvider } from './i18n';
import { MusicProvider } from './music';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <MusicProvider>
        <App />
      </MusicProvider>
    </LanguageProvider>
  </StrictMode>,
);
