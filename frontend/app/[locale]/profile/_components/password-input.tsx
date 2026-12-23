'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function PasswordInput(props: Readonly<Omit<ComponentProps<typeof Input>, 'type'>>) {
  const [visible, setVisible] = useState(false);
  const t = useTranslations('auth');

  useEffect(() => {
    if (!props.value) setVisible(false);
  }, [props.value]);

  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className="pr-12" />
      <Button
        type="button"
        variant="ghost"
        aria-label={t(visible ? 'hidePassword' : 'showPassword')}
        onClick={() => setVisible((current) => !current)}
        className="absolute top-0 right-0 size-12 text-muted-foreground"
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
