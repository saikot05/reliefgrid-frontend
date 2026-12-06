import {
  Activity,
  AlertTriangle,
  Building2,
  ClipboardList,
  Home,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { EffectiveRole } from '@/lib/api/auth';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: EffectiveRole[];
}

const ALL_ROLES: EffectiveRole[] = [
  'SYSTEM_ADMIN',
  'EMERGENCY_COORDINATOR',
  'RELIEF_ORG',
  'SHELTER_MANAGER',
  'VOLUNTEER',
  'USER',
];

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    label: 'Incidents',
    href: '/incidents',
    icon: AlertTriangle,
    roles: [
      'SYSTEM_ADMIN',
      'EMERGENCY_COORDINATOR',
      'RELIEF_ORG',
      'SHELTER_MANAGER',
      'VOLUNTEER',
    ],
  },
  {
    label: 'Emergency Requests',
    href: '/requests',
    icon: Activity,
    roles: ['SYSTEM_ADMIN', 'EMERGENCY_COORDINATOR', 'RELIEF_ORG', 'VOLUNTEER'],
  },
  {
    label: 'Inventory',
    href: '/inventory',
    icon: Package,
    roles: ['SYSTEM_ADMIN', 'EMERGENCY_COORDINATOR', 'RELIEF_ORG'],
  },
  {
    label: 'Allocations',
    href: '/allocations',
    icon: Truck,
    roles: ['SYSTEM_ADMIN', 'EMERGENCY_COORDINATOR', 'RELIEF_ORG'],
  },
  {
    label: 'Shelters',
    href: '/shelters',
    icon: Home,
    roles: [
      'SYSTEM_ADMIN',
      'EMERGENCY_COORDINATOR',
      'RELIEF_ORG',
      'SHELTER_MANAGER',
    ],
  },
  {
    label: 'Tasks',
    href: '/tasks',
    icon: ClipboardList,
    roles: ['SYSTEM_ADMIN', 'EMERGENCY_COORDINATOR', 'VOLUNTEER', 'USER'],
  },
  {
    label: 'Organizations',
    href: '/organizations',
    icon: Building2,
    roles: ['SYSTEM_ADMIN'],
  },
  {
    label: 'Users',
    href: '/users',
    icon: Users,
    roles: ['SYSTEM_ADMIN'],
  },
  {
    label: 'Audit Logs',
    href: '/audit-logs',
    icon: ShieldCheck,
    roles: ALL_ROLES,
  },
];

export function getNavItemsForRole(role: EffectiveRole | null): NavItem[] {
  if (!role) {
    return [];
  }
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function formatRoleLabel(role: EffectiveRole | null): string {
  if (!role) {
    return 'Guest';
  }
  return role
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
}
