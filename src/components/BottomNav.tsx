'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, MapPin, Menu, Globe } from 'lucide-react';

const ITEMS = [
  { href: '/home', label: 'Home', icon: Home, match: ['/home'] },
  { href: '/learn', label: 'Learn', icon: BookOpen, match: ['/learn', '/care', '/choices', '/feel-better', '/rights', '/article'] },
  { href: '/find-support', label: 'Services', icon: MapPin, match: ['/find-support', '/services'] },
  { href: '/more', label: 'More', icon: Menu, match: ['/more', '/cycle', '/privacy', '/settings'] },
];

export function BottomNav() {
  const pathname = usePathname() ?? '';
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {ITEMS.map((item) => {
        const active = item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="bottom-nav-item"
            data-active={active}
            aria-current={active ? 'page' : undefined}
          >
            <span className="nav-icon-wrap">
              <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
            </span>
            {item.label}
          </Link>
        );
      })}
      <Link href="/web" className="bottom-nav-item responsive-web-link" aria-label="Open web version">
        <span className="nav-icon-wrap">
          <Globe size={19} strokeWidth={1.9} />
        </span>
        Web version
      </Link>
    </nav>
  );
}
