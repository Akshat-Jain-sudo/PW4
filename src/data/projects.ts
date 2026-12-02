export interface ProjectItem {
  id: string;
  title: string;
  classification: string;
  description: string;
  technologies: string[];
  silhouetteKind: 'symbiote' | 'codetoword' | 'archive-iii' | 'archive-iv';
  /** Optional real screenshot/artwork URL for particle silhouette + resolved preview */
  imageUrl?: string;
  /** Populate with your verified GitHub URL */
  githubUrl?: string;
  /** Populate with your verified Live Demo URL */
  liveUrl?: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'symbiote',
    title: 'SYMBIOTE',
    classification: 'ARTIFACT 01 // COMMERCE INTELLIGENCE',
    description:
      'A multi-platform shopping intelligence and price-comparison platform featuring product discovery, cart optimization, shopping assistance and related tools.',
    technologies: ['React', 'Node.js', 'Express.js', 'REST APIs', 'MongoDB'],
    silhouetteKind: 'symbiote',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'code-to-word',
    title: 'CODE TO WORD',
    classification: 'ARTIFACT 02 // VS CODE EXTENSION',
    description:
      'A VS Code extension that automatically generates structured programming lab reports using AI.',
    technologies: ['JavaScript', 'VS Code API', 'Node.js', 'AI Automation'],
    silhouetteKind: 'codetoword',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'archive-slot-03',
    title: 'ARCHIVE SLOT III',
    classification: 'ARTIFACT 03 // EDITABLE SLOT',
    description:
      'Editable project placeholder in src/data/projects.ts. Add your verified project title, architecture description, stack, screenshot imageUrl, GitHub URL, and live demo URL.',
    technologies: ['C++', 'Python', 'PostgreSQL'],
    silhouetteKind: 'archive-iii',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
  {
    id: 'archive-slot-04',
    title: 'ARCHIVE SLOT IV',
    classification: 'ARTIFACT 04 // EDITABLE SLOT',
    description:
      'Editable project placeholder in src/data/projects.ts. Supports custom image-to-particle silhouette extraction once an imageUrl is supplied.',
    technologies: ['Python', 'Scikit-learn', 'Pandas', 'React'],
    silhouetteKind: 'archive-iv',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  },
];
