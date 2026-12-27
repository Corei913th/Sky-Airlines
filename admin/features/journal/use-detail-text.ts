import { type AdminAuditEntry, AuditAction } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';

/** An entry's detail in words: a role or a case is stored as its code. */
export function useDetailText() {
  const t = useTranslations();

  return ({ action, detail }: AdminAuditEntry) => {
    if (!detail) return null;
    if (action === AuditAction.ROLE_CHANGED) return t(`roles.${detail}`);
    if (action === AuditAction.CASE_HANDLED) return t(`cases.${detail}`);
    return detail;
  };
}
