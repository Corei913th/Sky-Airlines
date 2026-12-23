import { countryName } from '@/lib/i18n/country-name';
import {
  AE,
  BE,
  BF,
  BJ,
  CA,
  CD,
  CF,
  CG,
  CH,
  CI,
  CM,
  DE,
  DZ,
  EG,
  ES,
  FR,
  GA,
  GB,
  GH,
  GQ,
  IT,
  MA,
  ML,
  NE,
  NG,
  NL,
  QA,
  SN,
  TD,
  TG,
  TN,
  TR,
  US,
} from 'country-flag-icons/react/3x2';
import type { FlagComponent } from 'country-flag-icons/react/3x2';

export interface Country {
  iso: string;
  name: string;
  dial: string;
  Flag: FlagComponent;
}

const country = (iso: string, dial: string, Flag: Country['Flag']): Country => ({
  iso,
  dial,
  Flag,
  // Read at display time: the language can change without reloading this module.
  get name() {
    return countryName(iso);
  },
});

/** Cameroon first (the default), then the countries travellers most often pay from. */
export const COUNTRIES: Country[] = [
  country('CM', '237', CM),
  country('FR', '33', FR),
  country('BE', '32', BE),
  country('CH', '41', CH),
  country('CA', '1', CA),
  country('US', '1', US),
  country('GB', '44', GB),
  country('DE', '49', DE),
  country('IT', '39', IT),
  country('ES', '34', ES),
  country('NL', '31', NL),
  country('SN', '221', SN),
  country('CI', '225', CI),
  country('GA', '241', GA),
  country('CG', '242', CG),
  country('CD', '243', CD),
  country('TD', '235', TD),
  country('CF', '236', CF),
  country('GQ', '240', GQ),
  country('NG', '234', NG),
  country('GH', '233', GH),
  country('BJ', '229', BJ),
  country('TG', '228', TG),
  country('BF', '226', BF),
  country('ML', '223', ML),
  country('NE', '227', NE),
  country('MA', '212', MA),
  country('DZ', '213', DZ),
  country('TN', '216', TN),
  country('EG', '20', EG),
  country('TR', '90', TR),
  country('AE', '971', AE),
  country('QA', '974', QA),
];

export const DEFAULT_COUNTRY = COUNTRIES[0];

export const countryOf = (iso: string) => COUNTRIES.find((c) => c.iso === iso) ?? DEFAULT_COUNTRY;
