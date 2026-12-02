import { ArrowUpRight, ExternalLink, FolderGit2 } from 'lucide-react';
import { EngravedCard } from '../components/ui/EngravedCard';
import { GoldDivider } from '../components/ui/GoldDivider';
import { RoyalButton } from '../components/ui/RoyalButton';
import { SectionLabel } from '../components/ui/SectionLabel';
import { PROJECTS_CONTENT, type ProjectEntry } from '../data/projects';

interface ProjectsProps {
  activeIndex: number;
  onSelectProject: (index: number) => void;
  onCardHoverAttract: (hovering: boolean) => void;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  visualStageRef: React.RefObject<HTMLDivElement | null>;
}

function ArchiveArtwork({ project }: { project: ProjectEntry }) {
  if (project.imageUrl) {
    return (
      <img
        src={project.imageUrl}
        alt={`${project.title} preview`}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 420 240"
      width="100%"
      height="100%"
      aria-hidden="true"
      style={{ display: 'block', background: 'var(--surface-abyss)' }}
    >
      <defs>
        <pattern id="imperial-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M 28 0 L 0 0 0 28"
            fill="none"
            stroke="var(--hairline-silver)"
            strokeWidth="0.6"
          />
        </pattern>
      </defs>
      <rect width="420" height="240" fill="url(#imperial-grid)" />

      {project.silhouetteKind === 'symbiote' && (
        <g fill="none" strokeWidth="1.4">
          <circle cx="210" cy="120" r="28" stroke="var(--gold-champagne)" />
          <circle cx="210" cy="120" r="56" stroke="var(--emerald-royal)" />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            const ox = 210 + Math.cos(a) * 90;
            const oy = 120 + Math.sin(a) * 78;
            return (
              <g key={i}>
                <line
                  x1={210 + Math.cos(a) * 28}
                  y1={120 + Math.sin(a) * 28}
                  x2={ox}
                  y2={oy}
                  stroke="var(--silver-metal)"
                  strokeOpacity="0.6"
                />
                <rect x={ox - 11} y={oy - 11} width="22" height="22" stroke="var(--gold-antique)" />
              </g>
            );
          })}
        </g>
      )}

      {project.silhouetteKind === 'codetoword' && (
        <g fill="none" strokeWidth="1.6">
          <path d="M 90 78 L 60 120 L 90 162" stroke="var(--gold-champagne)" />
          <path d="M 150 78 L 180 120 L 150 162" stroke="var(--gold-champagne)" />
          <path d="M 132 70 L 108 170" stroke="var(--emerald-royal)" />
          <rect x="246" y="42" width="112" height="156" stroke="var(--gold-antique)" />
          <rect x="262" y="62" width="64" height="7" fill="var(--gold-champagne)" />
          <rect x="262" y="84" width="80" height="5" fill="var(--silver-metal)" opacity="0.55" />
          <rect x="262" y="102" width="72" height="5" fill="var(--silver-metal)" opacity="0.4" />
          <rect x="262" y="120" width="80" height="5" fill="var(--emerald-royal)" />
          <rect x="262" y="138" width="56" height="5" fill="var(--gold-antique)" />
        </g>
      )}

      {(project.silhouetteKind === 'placeholder-iii' ||
        project.silhouetteKind === 'placeholder-iv') && (
        <g fill="none" strokeWidth="1.4">
          <polygon points="210,38 302,82 210,126 118,82" stroke="var(--gold-champagne)" />
          <polygon points="210,82 302,126 210,170 118,126" stroke="var(--emerald-royal)" />
          <polygon points="210,126 302,170 210,214 118,170" stroke="var(--silver-metal)" />
        </g>
      )}

      <text
        x="210"
        y="226"
        textAnchor="middle"
        fill="var(--text-secondary)"
        fontSize="10"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="2"
      >
        {project.imageUrl ? 'RESOLVED ARCHIVE VISUAL' : 'SILHOUETTE // [EDIT IMAGEURL IN PROJECTS.TS]'}
      </text>
    </svg>
  );
}

export function Projects({
  activeIndex,
  onSelectProject,
  onCardHoverAttract,
  sectionRef,
  stageRef,
  visualStageRef,
}: ProjectsProps) {
  const active = PROJECTS_CONTENT[activeIndex] ?? PROJECTS_CONTENT[0];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="story-section is-projects"
      aria-label="Projects — The Royal Archive"
    >
      <div className="story-sticky-stage">
        <div className="story-container editorial-two-col">
          {/* Left column aligns inside the gold particle card frame & particle title */}
          <div
            ref={visualStageRef}
            className="particle-reveal-center"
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
                border: '1px solid var(--hairline-gold)',
                background: 'var(--surface-abyss)',
                height: '210px',
                overflow: 'hidden',
              }}
            >
              <ArchiveArtwork project={active} />
            </div>
          </div>

          <div ref={stageRef} className="particle-reveal">
            <EngravedCard
              enableTilt
              onCardHoverChange={onCardHoverAttract}
              style={{ padding: '1.6rem' }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.75rem',
                }}
              >
                <SectionLabel indexLabel="III" title="The Royal Archive" />
                <span className="tech-chip is-emerald">{active.subtitle}</span>
              </div>

              <GoldDivider glyph="⚜" />

              {/* View Archive Horizontal Selector */}
              <div className="archive-horizontal-strip" style={{ margin: '1rem 0 1.15rem' }}>
                {PROJECTS_CONTENT.map((proj, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onSelectProject(idx)}
                      style={{
                        textAlign: 'left',
                        padding: '0.62rem 0.78rem',
                        background: isActive
                          ? 'rgba(197, 161, 91, 0.1)'
                          : 'var(--surface-abyss)',
                        border: `1px solid ${
                          isActive ? 'var(--gold-antique)' : 'var(--hairline-silver)'
                        }`,
                        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      <div className="font-label" style={{ fontSize: '0.62rem', color: 'var(--gold-antique)' }}>
                        0{idx + 1} · View Archive
                      </div>
                      <div
                        className="font-display"
                        style={{ fontSize: '0.96rem', marginTop: '0.15rem' }}
                      >
                        {proj.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              <h3
                className="font-display engraved-text"
                style={{
                  margin: '0 0 0.55rem',
                  fontSize: '1.78rem',
                  color: 'var(--gold-champagne)',
                }}
              >
                {active.title}
              </h3>

              <p
                className="body-copy"
                style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}
              >
                {active.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.2rem' }}>
                {active.techStack.map((tech) => (
                  <span key={tech} className="tech-chip is-gold">
                    {tech}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                {active.githubUrl ? (
                  <RoyalButton
                    href={active.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    variant="gold"
                  >
                    <FolderGit2 size={14} />
                    <span>GitHub</span>
                    <ArrowUpRight size={13} />
                  </RoyalButton>
                ) : (
                  <RoyalButton disabled title="Set githubUrl in src/data/projects.ts">
                    <FolderGit2 size={14} />
                    <span>GitHub [EDIT ME]</span>
                  </RoyalButton>
                )}

                {active.liveUrl ? (
                  <RoyalButton
                    href={active.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    variant="emerald"
                  >
                    <ExternalLink size={14} />
                    <span>Live Demo</span>
                  </RoyalButton>
                ) : (
                  <RoyalButton disabled title="Set liveUrl in src/data/projects.ts">
                    <ExternalLink size={14} />
                    <span>Live Demo [EDIT ME]</span>
                  </RoyalButton>
                )}
              </div>
            </EngravedCard>
          </div>
        </div>
      </div>
    </section>
  );
}
