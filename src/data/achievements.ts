export interface ImperialRecord {
  id: string;
  platform: 'LeetCode' | 'CodeChef' | 'GitHub' | 'Kaggle' | 'Certifications' | 'Academic';
  headline: string;
  metricValue: string;
  metricLabel: string;
  detail: string;
  profileUrl?: string;
}

export const ACHIEVEMENTS_HEADING = 'ACHIEVEMENTS';

export const IMPERIAL_RECORDS: ImperialRecord[] = [
  {
    id: 'leetcode',
    platform: 'LeetCode',
    headline: 'Algorithmic Problem Solving',
    metricValue: 'EDIT',
    metricLabel: 'Solved / Rating',
    detail: 'Update with your verified LeetCode handle, problems solved, and contest rating.',
    profileUrl: '',
  },
  {
    id: 'codechef',
    platform: 'CodeChef',
    headline: 'Competitive Programming',
    metricValue: 'EDIT',
    metricLabel: 'Division / Stars',
    detail: 'Update with your verified CodeChef handle, star tier, and peak rating.',
    profileUrl: '',
  },
  {
    id: 'github',
    platform: 'GitHub',
    headline: 'Open Source & Repositories',
    metricValue: 'EDIT',
    metricLabel: 'Public Repos / Commits',
    detail: 'Update with your verified GitHub username and repository highlights.',
    profileUrl: '',
  },
  {
    id: 'kaggle',
    platform: 'Kaggle',
    headline: 'Data Science & ML Notebooks',
    metricValue: 'EDIT',
    metricLabel: 'Tier / Competitions',
    detail: 'Update with your verified Kaggle profile, notebooks, or competition standings.',
    profileUrl: '',
  },
  {
    id: 'certifications',
    platform: 'Certifications',
    headline: 'Technical Credentials',
    metricValue: 'EDIT',
    metricLabel: 'Verified Count',
    detail: 'Add verified coursework or industry certifications with issuing institutions.',
    profileUrl: '',
  },
  {
    id: 'academic',
    platform: 'Academic',
    headline: 'Delhi Technological University',
    metricValue: 'DTU IT',
    metricLabel: 'B.Tech Standing',
    detail: 'B.Tech in Information Technology — add verified CGPA, honors, or society leadership.',
    profileUrl: '',
  },
];
