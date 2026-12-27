'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { parseAsStringEnum, useQueryState } from 'nuqs';
import {
  CAMEROON_MOBILE_MONEY_REGEX,
  PaymentMethod,
  type MobileMoneyOperator,
  type PayDto,
} from '@sky-airlines/contracts';

const NON_DIGITS = /\D/g;
// Nine digits is the whole national number: nothing more can be typed.
const LOCAL_PHONE_LENGTH = 9;

export function usePaymentFields(cardOnly: boolean) {
  const [chosen, setMethod] = useQueryState(
    'method',
    parseAsStringEnum<PaymentMethod>(Object.values(PaymentMethod)).withDefault(
      PaymentMethod.MOBILE_MONEY,
    ),
  );
  // Whatever the address says, a total above the ceiling is paid by card.
  const method = cardOnly ? PaymentMethod.CARD : chosen;
  const t = useTranslations('pay');
  const [operator, setOperator] = useState<MobileMoneyOperator | null>(null);
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [operatorError, setOperatorError] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const termsRef = useRef<HTMLInputElement>(null);
  const operatorRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const digits = phone.replace(NON_DIGITS, '');

  function validate(): PayDto | null {
    setTermsError(!accepted);
    if (method === PaymentMethod.CARD) {
      if (!accepted) termsRef.current?.focus();
      return accepted ? { method, acceptTerms: true } : null;
    }
    const phoneValid = CAMEROON_MOBILE_MONEY_REGEX.test(`+237${digits}`);
    setOperatorError(operator === null);
    setPhoneError(phoneValid ? null : t('phoneRule'));
    if (operator === null) operatorRef.current?.focus();
    else if (!phoneValid) phoneRef.current?.focus();
    else if (!accepted) termsRef.current?.focus();
    if (!operator || !phoneValid || !accepted) return null;
    return { method, operator, phone: `+237${digits}`, acceptTerms: true };
  }

  function refusePhone() {
    setPhoneError(t('phoneRefused'));
    phoneRef.current?.focus();
  }

  return {
    method,
    setMethod,
    operator,
    chooseOperator: (next: MobileMoneyOperator) => {
      setOperator(next);
      setOperatorError(false);
    },
    phone,
    typePhone: (next: string) => {
      setPhone(next.replace(NON_DIGITS, '').slice(0, LOCAL_PHONE_LENGTH));
      setPhoneError(null);
    },
    digits,
    phoneError,
    operatorError,
    operatorRef,
    phoneRef,
    accepted,
    accept: (next: boolean) => {
      setAccepted(next);
      setTermsError(false);
    },
    termsError,
    termsRef,
    validate,
    refusePhone,
  };
}
