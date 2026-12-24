import { useTranslations } from 'next-intl';
import type { UserRole } from '@sky-airlines/contracts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/ui/loading-button';

type RoleDialogProps = Readonly<{
  email: string;
  role: UserRole | null;
  pending: boolean;
  onConfirm: (role: UserRole) => void;
  onClose: () => void;
}>;

export function RoleDialog({ email, role, pending, onConfirm, onClose }: RoleDialogProps) {
  const t = useTranslations();

  return (
    <Dialog open={role !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('users.changeTitle')}</DialogTitle>
          <DialogDescription>
            {role && t('users.changeText', { email, role: t(`roles.${role}`) })}
          </DialogDescription>
        </DialogHeader>
        <LoadingButton loading={pending} onClick={() => role && onConfirm(role)}>
          {t('common.confirm')}
        </LoadingButton>
      </DialogContent>
    </Dialog>
  );
}
