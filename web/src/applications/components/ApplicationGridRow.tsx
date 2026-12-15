import { useTranslation } from 'react-i18next';
import type { ApplicationRow } from '../models/ApplicationRow.ts';

/** One application as a row of the grid. */
export function ApplicationGridRow(props: { application: ApplicationRow; rowIndex: number; top: number }) {
  const { t, i18n } = useTranslation();
  const { application } = props;
  const appliedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(
    new Date(application.appliedAt),
  );
  return (
    <div
      className="grid-row"
      role="row"
      aria-rowindex={props.rowIndex + 2}
      data-application-id={application.id}
      style={{ transform: `translateY(${props.top}px)` }}
    >
      <span role="gridcell">{application.candidateName}</span>
      <span role="gridcell">{application.jobTitle}</span>
      <span role="gridcell">{application.department}</span>
      <span role="gridcell">{application.location}</span>
      <span role="gridcell">{t(`stage.${application.stage}`)}</span>
      <span role="gridcell">{t(`status.${application.status}`)}</span>
      <span role="gridcell">{appliedOn}</span>
      <span role="gridcell" className="numeric">
        {application.score ?? t('grid.noScore')}
      </span>
    </div>
  );
}
