export type SkillCategoryKey =
  | 'PROGRAMMING'
  | 'CORE COMPUTER SCIENCE'
  | 'BACKEND AND DEVELOPMENT'
  | 'DATA AND MACHINE LEARNING';

export interface SkillCategoryData {
  id: SkillCategoryKey;
  label: string;
  accent: 'gold' | 'emerald';
  /** Anchor coordinate for the category cluster inside the 3D Knowledge Network */
  clusterCenter: [number, number, number];
  items: string[];
  description: string;
}

export const SKILL_CATEGORIES: SkillCategoryData[] = [
  {
    id: 'PROGRAMMING',
    label: 'Programming',
    accent: 'gold',
    clusterCenter: [-2.65, 1.05, 0.35],
    items: ['C++', 'Python', 'JavaScript', 'SQL'],
    description:
      'Systems-level problem solving, scripting automation, relational querying, and modern application logic.',
  },
  {
    id: 'CORE COMPUTER SCIENCE',
    label: 'Core Computer Science',
    accent: 'emerald',
    clusterCenter: [2.45, 1.15, -0.2],
    items: [
      'Data Structures and Algorithms',
      'OOP',
      'DBMS',
      'Operating Systems',
      'Computer Networks',
    ],
    description:
      'Foundational computer engineering principles governing complexity, concurrency, storage engines, and protocols.',
  },
  {
    id: 'BACKEND AND DEVELOPMENT',
    label: 'Backend and Development',
    accent: 'gold',
    clusterCenter: [-2.25, -0.95, -0.35],
    items: ['Node.js', 'Express.js', 'React', 'REST APIs', 'MongoDB', 'PostgreSQL'],
    description:
      'End-to-end web architecture spanning responsive React interfaces, REST services, and SQL/NoSQL persistence.',
  },
  {
    id: 'DATA AND MACHINE LEARNING',
    label: 'Data and Machine Learning',
    accent: 'emerald',
    clusterCenter: [2.35, -0.85, 0.3],
    items: ['NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'Scikit-learn'],
    description:
      'Numerical computation, exploratory data analysis, statistical visualization, and predictive modeling.',
  },
];
