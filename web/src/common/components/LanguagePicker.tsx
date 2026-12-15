import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '../i18n/createI18n.ts';

/** Lets the recruiter choose French or English. */
export function LanguagePicker() {
  const { t, i18n } = useTranslation();
  return (
    <label className="language-picker">
      {t('language.label')}{' '}
      <select value={i18n.language} onChange={(event) => void i18n.changeLanguage(event.target.value)}>
        {supportedLanguages.map((language) => (
          <option key={language} value={language}>
            {t(`language.${language}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
