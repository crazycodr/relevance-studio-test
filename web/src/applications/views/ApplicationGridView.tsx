import { useTranslation } from 'react-i18next';
import { LanguagePicker } from '../../common/components/LanguagePicker.tsx';
import { ApplicationGrid } from '../components/ApplicationGrid.tsx';
import { ApplicationTotal } from '../components/ApplicationTotal.tsx';
import type { ApplicationPageRepository } from '../repositories/ApplicationPageRepository.ts';
import { useApplicationPages } from '../stores/useApplicationPages.ts';

/** The screen of an organisation's applications. */
export function ApplicationGridView(props: { repository: ApplicationPageRepository; pageSize: number }) {
  const { t } = useTranslation();
  const store = useApplicationPages(props);
  return (
    <main className="grid-view">
      <header className="grid-view-header">
        <h1>{t('grid.title')}</h1>
        <ApplicationTotal total={store.state.total} />
        <LanguagePicker />
      </header>
      {store.state.failedPage === undefined ? null : (
        <p className="grid-error" role="alert">
          {t('grid.error')}{' '}
          <button type="button" onClick={store.retry}>
            {t('grid.retry')}
          </button>
        </p>
      )}
      <ApplicationGrid store={store} />
    </main>
  );
}
