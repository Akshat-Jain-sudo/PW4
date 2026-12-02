import { ArrowUpRight, ExternalLink, FolderGit2 } from 'lucide-react';
import type { ProjectItem } from '../../data/projects';
import { RoyalDivider } from '../ui/RoyalDivider';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  activeProjectIndex: number;
  onSelectProject: (index: number) => void;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  visualStageRef: React.RefObject<HTMLDivElement | null>;
}

function ArchiveArtifactPreview({ project }: { project: ProjectItem }) {
  if (project.imageUrl) {
    return (
      <img
        src={project.imageUrl}
        alt={`${project.title} visual`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 420 260"
      width="100%"
      height="100%"
      aria-hidden="true"
      style={{ display: 'block', background: 'rgba(8, 7, 6, 0.45)' }}
    >
      <defs>
        <pattern id="royal-archive-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M 28 0 L 0 0 0 28"
            fill="none"
            stroke="rgba(197, 161, 91, 0.08)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="420" height="260" fill="url(#royal-archive-grid)" />

      {project.silhouetteKind === 'symbiote' && (
        <g stroke="#C5A15B" fill="none" strokeWidth="1.4">
          <circle cx="210" cy="130" r="30" stroke="#E4C98B" />
          <circle cx="210" cy="130" r="58" stroke="#075C43" strokeWidth="1.8" />
          {Array.from({ length: 6 }).map((_, idx) => {
            const a = (idx / 6) * Math.PI * 2;
            const ox = 210 + Math.cos(a) * 92;
            const oy = 130 + Math.sin(a) * 82;
            return (
              <g key={idx}>
                <line
                  x1={210 + Math.cos(a) * 30}
                  y1={130 + Math.sin(a) * 30}
                  x2={ox}
                  y2={oy}
                  stroke="#B7B5AF"
                  strokeOpacity="0.65"
                />
                <rect x={ox - 12} y={oy - 12} width="24" height="24" stroke="#E4C98B" />
              </g>
            );
          })}
        </g>
      )}

      {project.silhouetteKind === 'codetoword' && (
        <g fill="none" strokeWidth="1.6">
          <path d="M 88 84 L 58 130 L 88 176" stroke="#E4C98B" />
          <path d="M 152 84 L 182 130 L 152 176" stroke="#E4C98B" />
          <path d="M 132 76 L 108 184" stroke="#075C43" />
          <path d="M 194 130 L 236 130" stroke="#C5A15B" strokeDasharray="4 4" />
          <rect x="246" y="48" width="114" height="164" stroke="#C5A15B" />
          <rect x="262" y="68" width="66" height="8" fill="#E4C98B" fillOpacity="0.75" />
          <rect x="262" y="90" width="82" height="6" fill="#B7B5AF" fillOpacity="0.55" />
          <rect x="262" y="108" width="74" height="6" fill="#B7B5AF" fillOpacity="0.4" />
          <rect x="262" y="126" width="82" height="6" fill="#075C43" fillOpacity="0.75" />
          <rect x="262" y="144" width="58" height="6" fill="#C5A15B" fillOpacity="0.65" />
        </g>
      )}

      {(project.silhouetteKind === 'archive-iii' ||
        project.silhouetteKind === 'archive-iv') && (
        <g stroke="#C5A15B" fill="none" strokeWidth="1.4">
          <polygon points="210,44 304,88 210,132 116,88" stroke="#E4C98B" />
          <polygon points="210,88 304,132 210,176 116,132" stroke="#075C43" />
          <polygon points="210,132 304,176 210,220 116,176" stroke="#B7B5AF" />
        </g>
      )}

      <text
        x="210"
        y="244"
        textAnchor="middle"
        fill="#A49B8C"
        fontSize="10"
        fontFamily="Barlow Condensed, sans-serif"
        letterSpacing="2"
      >
        {project.imageUrl ? 'ARCHIVE VISUAL' : 'SILHOUETTE SCHEMATIC // SET IMAGEURL IN PROJECTS.TS'}
      </text>
    </svg>
  );
}

export function ProjectsSection({
  projects,
  activeProjectIndex,
  onSelectProject,
  sectionRef,
  stageRef,
  visualStageRef,
}: ProjectsSectionProps) {
  const active = projects[activeProjectIndex] ?? projects[0];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="imperial-section is-projects"
      aria-label="The Royal Archive"
    >
      <div className="imperial-stage">
        <div className="imperial-stage-inner imperial-two-col">
          {/* Left column aligns inside the 3D gold particle card frame & title */}
          <div
            ref={visualStageRef}
            className="assembly-reveal-symmetrical"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              minHeight: '340px',
              paddingTop: '7.5rem',
            }}
          >
            <div
              style={{
                border: '1px solid var(--border-engraved)',
                background: 'rgba(5, 5, 5, 0.5)',
                height: '215px',
                overflow: 'hidden',
              }}
            >
              <ArchiveArtifactPreview project={active} />
            </div>
          </div>

          {/* Right column: Royal Archive artifact inspection */}
          <div
            ref={stageRef}
            className="royal-panel assembly-reveal"
            data-interactive="true"
            style={{ padding: '1.6rem' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
              }}
            >
              <span className="font-tech" style={{ fontSize: '0.76rem', color: 'var(--antique-gold)' }}>
                III // THE ROYAL ARCHIVE
              </span>
              <span className="imperial-tag is-emerald">{active.classification}</span>
            </div>

            <RoyalDivider />

            <div className="archive-selector-grid" style={{ margin: '1rem 0 1.15rem' }}>
              {projects.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  className={`archive-tab ${idx === activeProjectIndex ? 'is-active' : ''}`}
                  onClick={() => onSelectProject(idx)}
                >
                  <div className="font-tech" style={{ fontSize: '0.66rem', color: 'var(--antique-gold)' }}>
                    ARCHIVE 0{idx + 1}
                  </div>
                  <div className="font-royal" style={{ fontSize: '0.92rem', marginTop: '0.15rem' }}>
                    {proj.title}
                  </div>
                </button>
              ))}
            </div>

            <h3
              className="font-royal"
              style={{
                fontSize: '1.75rem',
                margin: '0 0 0.6rem',
                color: 'var(--champagne-gold)',
              }}
            >
              {active.title}
            </h3>

            <p
              style={{
                margin: '0 0 1rem',
                fontSize: '0.9rem',
                lineHeight: 1.65,
                color: 'var(--text-primary)',
              }}
            >
              {active.description}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.4rem',
                marginBottom: '1.2rem',
              }}
            >
              {active.technologies.map((tech) => (
                <span key={tech} className="imperial-tag is-gold">
                  {tech}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              {active.githubUrl ? (
                <a
                  href={active.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="royal-btn is-gold"
                >
                  <FolderGit2 size={14} />
                  <span>GitHub Repository</span>
                  <ArrowUpRight size={13} />
                </a>
              ) : (
                <button
                  type="button"
                  className="royal-btn is-disabled"
                  disabled
                  title="Set githubUrl in src/data/projects.ts"
                >
                  <FolderGit2 size={14} />
                  <span>GitHub URL Editable</span>
                </button>
              )}

              {active.liveUrl ? (
                <a
                  href={active.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="royal-btn is-emerald"
                >
                  <ExternalLink size={14} />
                  <span>Live Deployment</span>
                </a>
              ) : (
                <button
                  type="button"
                  className="royal-btn is-disabled"
                  disabled
                  title="Set liveUrl in src/data/projects.ts"
                >
                  <ExternalLink size={14} />
                  <span>Live Demo URL Editable</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
