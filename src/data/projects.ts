export interface ProjectEntry {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  silhouetteKind: 'symbiote' | 'codetoword' | 'placeholder-iii' | 'placeholder-iv';
  /** Optional image URL sampled via luminance thresholding */
  imageUrl?: string;
  /** Populate in src/data/projects.ts — left empty until verified URL provided */
  githubUrl: string;
  /** Populate in src/data/projects.ts — left empty until verified URL provided */
  liveUrl: string;
}

export const PROJECTS_CONTENT: ProjectEntry[] = [
  {
    id: 'symbiote',
    title: 'SYMBIOTE',
    subtitle: 'Archive I // Commerce Intelligence',
    description:
      'A multi-platform shopping intelligence and price-comparison platform featuring product discovery, cart optimization, shopping assistance and related tools.',
    techStack: ['React', 'Node.js', 'Express.js', 'REST APIs', 'MongoDB'],
    silhouetteKind: 'symbiote',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'code-to-word',
    title: 'CODE TO WORD',
    subtitle: 'Archive II // VS Code Extension',
    description:
      'A VS Code extension that automatically generates structured programming lab reports using AI.',
    techStack: ['JavaScript', 'VS Code API', 'Node.js', 'AI Automation'],
    silhouetteKind: 'codetoword',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'archive-iii',
    title: 'ARCHIVE SLOT III',
    subtitle: 'Archive III // [EDIT ME]',
    description:
      '[EDIT ME] Replace with your third project description, architecture highlights, tech stack, screenshot imageUrl, GitHub URL, and live demo URL.',
    techStack: ['C++', 'Python', 'PostgreSQL'],
    silhouetteKind: 'placeholder-iii',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'archive-iv',
    title: 'ARCHIVE SLOT IV',
    subtitle: 'Archive IV // [EDIT ME]',
    description:
      '[EDIT ME] Replace with your fourth project description. Custom project images are automatically sampled into particles when imageUrl is set.',
    techStack: ['Python', 'Scikit-learn', 'Pandas', 'React'],
    silhouetteKind: 'placeholder-iv',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
];
