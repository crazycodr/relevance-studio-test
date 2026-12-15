import { useTranslation } from 'react-i18next';
import { applicationStageValues, applicationStatusValues } from '../../common/contract/openapi.generated.ts';
import type { ApplicationCriteria, ApplicationFilterField } from '../models/ApplicationCriteria.ts';
import type { ApplicationFacets } from '../models/ApplicationPage.ts';

// Sorts offered besides the default one (best match with search text, newest without): one useful direction per
// field of the contract's allow-list, plus both for the score. Status and stage are left out: their order is the
// codes' alphabetical one, not the hiring workflow's, until the operator decides (plan question 19).
const sortOptions = [
  'applied_at',
  '-score',
  'score',
  'candidate_name',
  'job_title',
  '-last_activity_at',
  '-updated_at',
];

/** Values offered for a filter: the contract's list when it closes one, otherwise the values the facets counted. */
function getFilterValues(field: ApplicationFilterField, facets: ApplicationFacets | undefined): readonly string[] {
  if (field === 'status') {
    return applicationStatusValues;
  }
  if (field === 'stage') {
    return applicationStageValues;
  }
  return Object.keys(facets?.[field] ?? {}).sort();
}

/** The search box, one filter per facet field with its counts, and the sort of the grid. */
export function ApplicationFilters(props: {
  criteria: ApplicationCriteria;
  facets: ApplicationFacets | undefined;
  onChange: (criteria: ApplicationCriteria) => void;
}) {
  const { t, i18n } = useTranslation();
  const { criteria, facets, onChange } = props;
  const formatCount = (count: number) => new Intl.NumberFormat(i18n.language).format(count);
  const filterFields: ApplicationFilterField[] = ['status', 'stage', 'department', 'source'];

  const labelOf = (field: ApplicationFilterField, value: string) =>
    field === 'status' || field === 'stage' || field === 'source' ? t(`${field}.${value}`, value) : value;

  // Each control names itself: a label wrapping a select would otherwise add every option to its accessible name.
  return (
    <form
      className="grid-filters"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <label className="grid-search">
        {t('filters.search')}
        <input
          aria-label={t('filters.search')}
          type="search"
          value={criteria.text}
          placeholder={t('filters.searchPlaceholder')}
          onChange={(event) => {
            onChange({ ...criteria, text: event.target.value });
          }}
        />
      </label>
      {filterFields.map((field) => (
        <label key={field}>
          {t(`filters.${field}`)}
          <select
            aria-label={t(`filters.${field}`)}
            value={criteria.filters[field]}
            onChange={(event) => {
              onChange({ ...criteria, filters: { ...criteria.filters, [field]: event.target.value } });
            }}
          >
            <option value="">{t('filters.all')}</option>
            {getFilterValues(field, facets).map((value) => (
              <option key={value} value={value}>
                {t('filters.valueWithCount', {
                  value: labelOf(field, value),
                  count: formatCount(facets?.[field][value] ?? 0),
                })}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label>
        {t('filters.sort')}
        <select
          aria-label={t('filters.sort')}
          value={criteria.sort}
          onChange={(event) => {
            onChange({ ...criteria, sort: event.target.value });
          }}
        >
          <option value="">{criteria.text.trim() === '' ? t('sort.newest') : t('sort.relevance')}</option>
          {sortOptions.map((sort) => (
            <option key={sort} value={sort}>
              {t(`sort.${sort}`)}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
