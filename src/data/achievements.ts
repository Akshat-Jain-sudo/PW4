export interface AchievementRecord {
  id: string;
  platform: 'LeetCode' | 'CodeChef' | 'GitHub' | 'Kaggle' | 'Certifications' | 'Academic Honors';
  title: string;
  numericValue: number;
  numericSuffix: string;
  placeholderBadge: string;
  detail: string;
  url: string;
}

export const ACHIEVEMENTS_HEADING = 'ACHIEVEMENTS';

export const ACHIEVEMENT_RECORDS: AchievementRecord[] = [
  {
    id: 'leetcode',
    platform: 'LeetCode',
    title: 'Algorithmic Problem Solving',
    numericValue: 0,
    numericSuffix: '+',
    placeholderBadge: '[EDIT ME]',
    detail: '[EDIT ME] Add verified problems solved, contest rating, and LeetCode profile URL.',
    url: '',
  },
  {
    id: 'codechef',
    platform: 'CodeChef',
    title: 'Competitive Programming',
    numericValue: 0,
    numericSuffix: '★',
    placeholderBadge: '[EDIT ME]',
    detail: '[EDIT ME] Add verified CodeChef star tier, peak rating, and handle URL.',
    url: '',
  },
  {
    id: 'github',
    platform: 'GitHub',
    title: 'Open Source & Repositories',
    numericValue: 0,
    numericSuffix: '+',
    placeholderBadge: '[EDIT ME]',
    detail: '[EDIT ME] Add verified repository count, contributions, and GitHub URL.',
    url: '',
  },
  {
    id: 'kaggle',
    platform: 'Kaggle',
    title: 'Data Science & ML Notebooks',
    numericValue: 0,
    numericSuffix: '',
    placeholderBadge: '[EDIT ME]',
    detail: '[EDIT ME] Add verified Kaggle tier, notebooks, and competition profile URL.',
    url: '',
  },
  {
    id: 'certifications',
    platform: 'Certifications',
    title: 'Verified Credentials',
    numericValue: 0,
    numericSuffix: '',
    placeholderBadge: '[EDIT ME]',
    detail: '[EDIT ME] Add verified technical certifications and issuing organizations.',
    url: '',
  },
  {
    id: 'academic',
    platform: 'Academic Honors',
    title: 'B.Tech IT · Delhi Technological University',
    numericValue: 0,
    numericSuffix: '',
    placeholderBadge: '[EDIT ME]',
    detail: '[EDIT ME] Add verified CGPA, academic honors, or society leadership at DTU.',
    url: '',
  },
];
