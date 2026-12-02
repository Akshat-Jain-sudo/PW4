export interface SkillCategory {
  id: string;
  title: string;
  accent: 'gold' | 'emerald';
  anchor: [number, number, number];
  skills: string[];
  summary: string;
}

export const SKILLS_DATA: SkillCategory[] = [
  {
    id: 'programming',
    title: 'Programming',
    accent: 'gold',
    anchor: [-2.65, 1.05, 0.35],
    skills: ['C++', 'Python', 'JavaScript', 'SQL'],
    summary: 'Algorithmic problem solving, automation pipelines, relational querying, and interactive logic.',
  },
  {
    id: 'core-cs',
    title: 'Core CS',
    accent: 'emerald',
    anchor: [2.45, 1.1, -0.25],
    skills: ['DSA', 'OOP', 'DBMS', 'OS', 'Computer Networks'],
    summary: 'Foundational computer science governing complexity, concurrency, storage, and networking.',
  },
  {
    id: 'backend',
    title: 'Backend',
    accent: 'gold',
    anchor: [-2.3, -0.95, -0.3],
    skills: ['Node.js', 'Express.js', 'React', 'REST APIs', 'MongoDB', 'PostgreSQL'],
    summary: 'Full-stack web systems, RESTful services, React UI engineering, and SQL/NoSQL modeling.',
  },
  {
    id: 'data-ml',
    title: 'Data / ML',
    accent: 'emerald',
    anchor: [2.35, -0.85, 0.3],
    skills: ['NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'Scikit-learn'],
    summary: 'Numerical arrays, exploratory data analysis, statistical visualization, and predictive modeling.',
  },
];
