import { useTranslation } from 'react-i18next';

/** How many applications the view holds: exact up to 10,000, a lower bound beyond. */
export function ApplicationTotal(props: { total: { value: number; isExact: boolean } | undefined }) {
  const { t, i18n } = useTranslation();
  if (props.total === undefined) {
    return <p className="grid-total">{t('grid.loading')}</p>;
  }
  if (props.total.value === 0) {
    return (
      <p className="grid-total" data-testid="application-total">
        {t('grid.noMatch')}
      </p>
    );
  }
  const options = {
    count: props.total.value,
    formattedCount: new Intl.NumberFormat(i18n.language).format(props.total.value),
  };
  return (
    <p className="grid-total" data-testid="application-total">
      {props.total.isExact ? t('grid.total', options) : t('grid.totalAtLeast', options)}
    </p>
  );
}
