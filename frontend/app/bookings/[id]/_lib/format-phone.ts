// Nine digits, shown as 6 70 00 00 00.
const NINE_DIGITS = /^(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/;

export const formatPhone = (digits: string) => digits.replace(NINE_DIGITS, '$1 $2 $3 $4 $5');
