export interface RouteSection {
  id: 'hero' | 'about' | 'skills' | 'projects' | 'achievements' | 'contact';
  navLabel: string;
}

export const PORTFOLIO_ROUTES: RouteSection[] = [
  { id: 'hero', navLabel: 'Index' },
  { id: 'about', navLabel: 'About' },
  { id: 'skills', navLabel: 'Skills' },
  { id: 'projects', navLabel: 'Archive' },
  { id: 'achievements', navLabel: 'Records' },
  { id: 'contact', navLabel: 'Contact' },
];
