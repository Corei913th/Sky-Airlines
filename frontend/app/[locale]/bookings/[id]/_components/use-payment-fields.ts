'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { parseAsStringEnum, useQueryState } from 'nuqs';
import type { PayDto } from '@sky-airlines/contracts';
import type { Operator } from './mobile-money-form';
import type { PaymentMethod } from './payment-method-picker';

// A Cameroonian mobile number once the +237 prefix is set aside.
const LOCAL_PHONE = /^6[5-9]\d{7}$/;
const NON_DIGITS = /\D/g;
// Nine digits is the whole national number: nothing more can be typed.
const LOCAL_PHONE_LENGTH = 9;

export function usePaymentFields() {
  const [method, setMethod] = useQueryState(
    'method',
    parseAsStringEnum<PaymentMethod>(['MOBILE_MONEY', 'CARD']).withDefault('MOBILE_MONEY'),
  );
  const t = useTranslations('pay');
  const [operator, setOperator] = useState<Operator | null>(null);
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [operatorError, setOperatorError] = useState(false);
  const operatorRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const digits = phone.replace(NON_DIGITS, '');

  function validate(): PayDto | null {
    if (method === 'CARD') return { method };
    const phoneValid = LOCAL_PHONE.test(digits);
    setOperatorError(operator === null);
    setPhoneError(phoneValid ? null : t('phoneRule'));
    if (operator === null) operatorRef.current?.focus();
    else if (!phoneValid) phoneRef.current?.focus();
    return operator && phoneValid ? { method, operator, phone: `+237${digits}` } : null;
  }

  function refusePhone() {
    setPhoneError(t('phoneRefused'));
    phoneRef.current?.focus();
  }

  return {
    method,
    setMethod,
    operator,
    chooseOperator: (next: Operator) => {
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
    validate,
    refusePhone,
  };
}
