import type { Locale } from 'next-intl';
import { text as privacyEn } from './_content/en/privacy';
import { text as termsEn } from './_content/en/terms';
import { text as privacyFr } from './_content/fr/privacy';
import { text as termsFr } from './_content/fr/terms';
import type { LegalDocumentText } from './legal-document';

type Documents = Record<string, LegalDocumentText>;

export const LEGAL_DOCUMENTS: Record<Locale, Documents> = {
  fr: { terms: termsFr, privacy: privacyFr },
  en: { terms: termsEn, privacy: privacyEn },
};
