'use client';

import { useState } from 'react';
import { copyText } from '@/lib/clipboard';
import { CheckIcon, ShareIcon } from './icons';

export function ShareSiteButton({
  className = 'btn btn-outline',
}: {
  className?: string;
}) {
  const [done, setDone] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/`;
    const text = 'معرض Z@M MOTORS — سيارات مستعملة مفحوصة في الغردقة';
    if (typeof navigator.share === 'function' && navigator.maxTouchPoints > 0) {
      try {
        await navigator.share({ title: 'Z@M MOTORS', text, url });
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    if (ok) {
      setDone(true);
      window.setTimeout(() => setDone(false), 2500);
    }
  };

  return (
    <button type="button" className={className} onClick={share}>
      {done ? (
        <>
          <CheckIcon size={17} /> تم نسخ الرابط
        </>
      ) : (
        <>
          <ShareIcon size={17} /> شارك المعرض
        </>
      )}
    </button>
  );
}
