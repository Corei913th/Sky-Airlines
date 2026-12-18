'use client';

import { useEffect, useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function PasswordInput(props: Readonly<Omit<ComponentProps<typeof Input>, 'type'>>) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!props.value) setVisible(false);
  }, [props.value]);

  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className="h-11 pr-12" />
      <Button
        type="button"
        variant="ghost"
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        onClick={() => setVisible((current) => !current)}
        className="absolute top-0 right-0 size-11 text-muted-foreground"
      >
        {visible ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
