'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function CopyReference({ reference }: Readonly<{ reference: string }>) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      toast.success('Référence copiée');
    } catch {
      toast.error('La référence n’a pas pu être copiée. Sélectionnez-la pour la copier.');
    }
  };

  return (
    <Button type="button" variant="outline" className="min-h-11" onClick={() => void copy()}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      Copier
    </Button>
  );
}
