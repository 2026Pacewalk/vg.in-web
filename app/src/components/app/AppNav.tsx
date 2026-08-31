'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icons';

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  /** Match nested routes too, e.g. /dashboard/invites/123. */
  exact?: boolean;
}

export interface NavGroup {
  heading?: string;
  items: NavItem[];
}

export function AppNav({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();

  const isCurrent = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <nav className="app-nav">
      {groups.map((group, gi) => (
        <div key={group.heading ?? gi} style={{ display: 'contents' }}>
          {group.heading && <p className="app-nav__sep">{group.heading}</p>}
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="app-nav__link"
              aria-current={isCurrent(item) ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
