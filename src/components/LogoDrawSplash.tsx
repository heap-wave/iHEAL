'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export function LogoDrawSplash({ className }: { className?: string }) {
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const hide = window.setTimeout(() => setLeaving(true), 2400);
    const finish = window.setTimeout(() => setDone(true), 2850);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(finish);
    };
  }, []);

  if (done) return null;

  return (
    <div
      className={cn('logo-draw-splash', leaving && 'logo-draw-splash-leaving', className)}
      role="status"
      aria-label="Launching iHEAL"
      onClick={() => setLeaving(true)}
    >
      <img
        src="/brand/logo-icon-transparent.png"
        alt=""
        width={172}
        height={172}
        className="logo-draw-mark"
      />
      <div className="logo-draw-word logo-word">iHEAL</div>
      <div className="logo-draw-tag logo-tag">Healthy. Safe. Empowered.</div>
    </div>
  );
}
