import { pageLocale } from './page-locale';

const regions = {
  fr: new Intl.DisplayNames('fr', { type: 'region' }),
  en: new Intl.DisplayNames('en', { type: 'region' }),
};

export const countryName = (countryCode: string) =>
  regions[pageLocale()].of(countryCode) ?? countryCode;
