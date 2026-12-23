import { useTranslations } from 'next-intl';
import type messages from '@/messages/fr.json';

type ValidationKey = keyof typeof messages.validation;

/** Form rules (shared schemas included) carry a key, not a sentence; anything else is shown as it is. */
export function useValidationText() {
  const t = useTranslations('validation');
  return (message: string) =>
    t.has(message as ValidationKey) ? t(message as ValidationKey) : message;
}
