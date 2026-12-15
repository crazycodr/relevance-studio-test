import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguagePicker } from '../../common/components/LanguagePicker.tsx';
import { useDebouncedValue } from '../../common/stores/useDebouncedValue.ts';
import { ApplicationFilters } from '../components/ApplicationFilters.tsx';
import { ApplicationGrid } from '../components/ApplicationGrid.tsx';
import { ApplicationTotal } from '../components/ApplicationTotal.tsx';
import { noApplicationCriteria } from '../models/ApplicationCriteria.ts';
import type { ApplicationPageRepository } from '../repositories/ApplicationPageRepository.ts';
import { useApplicationPages } from '../stores/useApplicationPages.ts';

// A new search starts once the recruiter stops typing or choosing for this long (docs/brief.md, "What we load").
const searchDelayInMilliseconds = 250;

/** The screen of an organisation's applications. */
export function ApplicationGridView(props: { repository: ApplicationPageRepository; pageSize: number }) {
  const { t } = useTranslation();
  const [criteria, setCriteria] = useState(noApplicationCriteria);
  const searchedCriteria = useDebouncedValue(criteria, searchDelayInMilliseconds);
  const store = useApplicationPages({ ...props, criteria: searchedCriteria });
  return (
    <main className="grid-view">
      <header className="grid-view-header">
        <h1>{t('grid.title')}</h1>
        <ApplicationTotal total={store.state.total} />
        <LanguagePicker />
      </header>
      <ApplicationFilters criteria={criteria} facets={store.state.facets} onChange={setCriteria} />
      {store.state.failedPage === undefined ? null : (
        <p className="grid-error" role="alert">
          {t('grid.error')}{' '}
          <button type="button" onClick={store.retry}>
            {t('grid.retry')}
          </button>
        </p>
      )}
      {/* A new search starts a new grid, scrolled to its first row. */}
      <ApplicationGrid key={JSON.stringify(searchedCriteria)} store={store} />
    </main>
  );
}
