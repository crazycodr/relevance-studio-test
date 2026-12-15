import { useTranslation } from 'react-i18next';

const columnKeys = ['candidate', 'jobTitle', 'department', 'location', 'stage', 'status', 'appliedAt', 'score'];

/** Column titles of the grid. */
export function ApplicationGridHeader() {
  const { t } = useTranslation();
  return (
    <div className="grid-row grid-header" role="row" aria-rowindex={1}>
      {columnKeys.map((key) => (
        <span key={key} role="columnheader">
          {t(`grid.columns.${key}`)}
        </span>
      ))}
    </div>
  );
}
