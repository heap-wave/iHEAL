import { cn } from '@/lib/utils';

/**
 * Responsive app frame: full-screen on phones, full-width tablet/desktop
 * layouts on larger displays. Kept named PhoneShell for existing callers.
 */
export function PhoneShell({
  children,
  className,
}: {
  children: React.ReactNode;
  statusTone?: 'light' | 'dark' | 'transparent';
  className?: string;
}) {
  return (
    <div className="stage">
      <div className={cn('phone-shell', className)}>{children}</div>
    </div>
  );
}
