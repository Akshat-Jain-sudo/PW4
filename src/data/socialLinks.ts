export interface SocialChannel {
  id: 'github' | 'linkedin' | 'resume';
  label: string;
  url: string;
  placeholder: string;
}

export const SOCIAL_CONTACT_DATA = {
  heading: 'CONTACT',
  subheading: 'The Final Ascension',
  statement:
    'Available for software engineering roles, full-stack systems builds, and technical collaborations.',
  email: 'akshat.jain@example.com',
  location: 'New Delhi, India · DTU',
  /** Optional Formspree endpoint (e.g. https://formspree.io/f/xxxxxx). Falls back to mailto when empty. */
  formspreeEndpoint: '',
  channels: [
    {
      id: 'github' as const,
      label: 'GitHub',
      url: '',
      placeholder: '[EDIT ME] Add GitHub URL in src/data/socialLinks.ts',
    },
    {
      id: 'linkedin' as const,
      label: 'LinkedIn',
      url: '',
      placeholder: '[EDIT ME] Add LinkedIn URL in src/data/socialLinks.ts',
    },
    {
      id: 'resume' as const,
      label: 'Resume',
      url: './resume.pdf',
      placeholder: 'Place resume.pdf in public/ or update src/data/socialLinks.ts',
    },
  ] satisfies SocialChannel[],
};
