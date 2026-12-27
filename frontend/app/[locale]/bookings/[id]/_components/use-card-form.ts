'use client';

import { useEffect, useRef, useState } from 'react';
const START_HEIGHT_PX = 520;
const CARD_FORM_SOURCE = 'mercy-pay';
// What the embedded card form posts to our page.
const CardFormMessage = {
  RESIZE: 'resize',
  PROCESSING: 'processing',
  FAILED: 'payment_failed',
  SUCCEEDED: 'payment_succeeded',
  EXPIRED: 'expired',
  ERROR: 'error',
} as const;

type Message = { source?: string; type?: string; height?: number };

// Listens to the form of `src` only: any other window or origin is ignored.
export function useCardForm(src: string, onSucceeded: () => void, onClosed: () => void) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(START_HEIGHT_PX);
  const [heard, setHeard] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const origin = new URL(src).origin;
    const listen = ({ origin: from, source, data }: MessageEvent<Message>) => {
      if (from !== origin || source !== frame.current?.contentWindow) return;
      if (data?.source !== CARD_FORM_SOURCE) return;
      setHeard(true);
      if (data.type === CardFormMessage.PROCESSING) setProcessing(true);
      else if (data.type === CardFormMessage.FAILED) setProcessing(false);
      if (data.type === CardFormMessage.RESIZE && data.height) setHeight(data.height);
      else if (data.type === CardFormMessage.SUCCEEDED) onSucceeded();
      else if (data.type === CardFormMessage.EXPIRED || data.type === CardFormMessage.ERROR) {
        onClosed();
      }
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, [src, onSucceeded, onClosed]);

  return { frame, height, heard, processing };
}
