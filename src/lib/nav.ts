export interface NavItem {
  href: string;
  label: string;
  /** Phase où la fonctionnalité devient réelle (indicatif, pour le shell). */
  phase: number;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Cockpit", phase: 0 },
  { href: "/villas", label: "Villas", phase: 1 },
  { href: "/planning", label: "Planning", phase: 2 },
  { href: "/messages", label: "Messages", phase: 3 },
  { href: "/proprietaires", label: "Propriétaires", phase: 2 },
  { href: "/reglages", label: "Réglages", phase: 1 },
];
