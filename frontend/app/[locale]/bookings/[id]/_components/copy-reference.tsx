'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function CopyReference({ reference }: Readonly<{ reference: string }>) {
  const toast = useToast();
  const t = useTranslations('booking');
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      toast.success(t('copied'));
    } catch {
      toast.error(t('copyFailed'));
    }
  };

  return (
    <Button type="button" variant="outline" className="h-12" onClick={() => void copy()}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {t('copy')}
    </Button>
  );
}
