import type { Ref } from 'react';
import { useTranslations } from 'next-intl';
import { ROUTES } from '@/constants/routes';
import { Link } from '@/i18n/navigation';

type TermsCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error: boolean;
  inputRef: Ref<HTMLInputElement>;
};

export function TermsCheckbox({
  checked,
  onChange,
  error,
  inputRef,
}: Readonly<TermsCheckboxProps>) {
  const t = useTranslations('pay');

  return (
    <div className="space-y-1">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
        <input
          type="checkbox"
          ref={inputRef}
          checked={checked}
          aria-invalid={error}
          className="size-5 shrink-0 accent-primary"
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          {t.rich('acceptTerms', {
            // A new tab: leaving the page would lose what was typed.
            link: (text) => (
              <Link
                href={ROUTES.legal.terms}
                target="_blank"
                className="font-semibold text-primary underline underline-offset-4"
              >
                {text}
              </Link>
            ),
          })}
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {t('termsRequired')}
        </p>
      )}
    </div>
  );
}
