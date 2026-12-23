import portraitImg from '../assets/images/akshat-portrait.jpg';

export interface ProfileContent {
  name: string;
  subtitle: string;
  tagline: string;
  aboutHeading: string;
  degree: string;
  university: string;
  introParagraphs: string[];
  interests: string[];
  background: string;
  /** Optional portrait URL for luminance-thresholded particle sampling */
  portraitImageUrl?: string;
}

export const PROFILE_CONTENT: ProfileContent = {
  name: 'AKSHAT JAIN',
  subtitle: 'Software Developer · DTU IT Student',
  tagline:
    'Constructing resilient software systems, AI-assisted developer tooling, and real-time interactive architectures.',
  aboutHeading: 'ABOUT',
  degree: 'B.Tech Information Technology',
  university: 'Delhi Technological University',
  introParagraphs: [
    'I am Akshat Jain, an Information Technology undergraduate at Delhi Technological University dedicated to engineering software where algorithmic discipline meets thoughtful system architecture.',
    'From multi-platform commerce intelligence engines to AI-powered developer extensions, I build tools that turn complex workflows into structured, reliable experiences.',
  ],
  interests: [
    'Full-Stack Systems Architecture',
    'Backend APIs & Distributed Data',
    'Applied Machine Learning',
    'Real-Time Graphics & WebGL',
  ],
  background:
    'Grounded in C++, Python, JavaScript, Data Structures & Algorithms, DBMS, Operating Systems, and modern full-stack engineering across React, Node.js, PostgreSQL, and MongoDB.',
  portraitImageUrl: portraitImg,
};
