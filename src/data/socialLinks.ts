export interface SocialLinkItem {
  id: 'github' | 'linkedin' | 'resume';
  label: string;
  placeholderNote: string;
  url: string;
}

export const CONTACT_DATA = {
  heading: 'CONTACT',
  subtitle: 'THE FINAL ASCENSION',
  statement:
    'Open to software engineering internships, full-stack systems architecture, and ambitious technical collaborations.',
  email: 'akshat.jain@example.com',
  location: 'New Delhi, India — DTU Campus',
  socialLinks: [
    {
      id: 'github' as const,
      label: 'GitHub',
      placeholderNote: 'Set GitHub URL in src/data/socialLinks.ts',
      url: '',
    },
    {
      id: 'linkedin' as const,
      label: 'LinkedIn',
      placeholderNote: 'Set LinkedIn URL in src/data/socialLinks.ts',
      url: '',
    },
    {
      id: 'resume' as const,
      label: 'Resume',
      placeholderNote: 'Set Resume PDF URL in src/data/socialLinks.ts',
      url: '',
    },
  ] satisfies SocialLinkItem[],
};
