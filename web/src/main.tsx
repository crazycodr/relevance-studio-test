// Composition root of the grid: the only file that reads the configuration and wires drivers into the rest.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { ApplicationGridView } from './applications/views/ApplicationGridView.tsx';
import { createApplicationPageRepository } from './applications/repositories/ApplicationPageRepository.ts';
import { createFetchHttpDriver } from './common/drivers/HttpDriver.ts';
import { createI18n, pickLanguage } from './common/i18n/createI18n.ts';
import './styles.css';

const pageSize = 100;
const organisationId = import.meta.env.VITE_ORGANISATION_ID ?? 'org_0001';
const repository = createApplicationPageRepository({
  httpDriver: createFetchHttpDriver({ baseUrl: '/api' }),
  organisationId,
  pageSize,
});
const i18n = await createI18n(pickLanguage(navigator.language));
const rootElement = document.getElementById('root');

if (rootElement !== null) {
  createRoot(rootElement).render(
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <ApplicationGridView repository={repository} pageSize={pageSize} />
      </I18nextProvider>
    </StrictMode>,
  );
}
