export interface ProfileData {
  name: string;
  roleTitle: string;
  heroSummary: string;
  awakeningNote: string;
  aboutHeading: string;
  degree: string;
  university: string;
  introduction: string[];
  interests: string[];
  technicalBackground: string;
  /** Optional portrait URL for image-based particle silhouette sampling */
  portraitImageUrl?: string;
}

export const PROFILE_DATA: ProfileData = {
  name: 'AKSHAT JAIN',
  roleTitle: 'Software Developer | DTU IT Student',
  heroSummary:
    'Engineering scalable software systems, intelligent developer tools, and real-time interactive architectures with structural precision.',
  awakeningNote: 'IMPERIAL CHAMBER // AWAKENING PARTICLE MATRIX',
  aboutHeading: 'ABOUT',
  degree: 'B.Tech Information Technology',
  university: 'Delhi Technological University',
  introduction: [
    'I am Akshat Jain, an Information Technology undergraduate at Delhi Technological University focused on full-stack engineering, core computer science, and algorithmic problem solving.',
    'From AI-powered developer extensions to multi-platform shopping intelligence systems, I approach software as engineered architecture—disciplined under the hood and effortless to use.',
  ],
  interests: [
    'Full-Stack Systems Architecture',
    'Backend APIs & Data Engineering',
    'Applied Machine Learning',
    'Real-Time Graphics & WebGL',
  ],
  technicalBackground:
    'Strong foundation in C++, Python, JavaScript, Data Structures & Algorithms, DBMS, Operating Systems, and production web engineering across React, Node.js, PostgreSQL, and MongoDB.',
};
