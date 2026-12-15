import i18next from 'i18next';
import type { i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';

export const supportedLanguages = ['en', 'fr'] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

/** Every text of the grid is reached by key, in French or English (project ADR 0101). */
export async function createI18n(language: SupportedLanguage): Promise<i18n> {
  const instance = i18next.createInstance();
  await instance.use(initReactI18next).init({
    lng: language,
    fallbackLng: 'en',
    resources: { en: { translation: en }, fr: { translation: fr } },
    interpolation: { escapeValue: false },
  });
  return instance;
}

/** The recruiter's language from the browser, French or English. */
export function pickLanguage(browserLanguage: string): SupportedLanguage {
  return browserLanguage.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}
