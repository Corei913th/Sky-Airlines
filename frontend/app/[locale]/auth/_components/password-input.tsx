'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { IconInput } from '@/components/icon-input';

type PasswordInputProps = Omit<React.ComponentProps<typeof IconInput>, 'icon' | 'type'>;

export function PasswordInput(props: Readonly<PasswordInputProps>) {
  const [visible, setVisible] = useState(false);
  const t = useTranslations('auth');
  const Toggle = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <IconInput icon={Lock} type={visible ? 'text' : 'password'} className="pr-12" {...props} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={t(visible ? 'hidePassword' : 'showPassword')}
        aria-pressed={visible}
        className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground active:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Toggle aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
