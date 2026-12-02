import { ACHIEVEMENTS_HEADING, ACHIEVEMENT_RECORDS } from '../data/achievements';
import { PROFILE_CONTENT } from '../data/profile';
import { PROJECTS_CONTENT } from '../data/projects';
import { SKILLS_DATA } from '../data/skills';
import { SOCIAL_CONTACT_DATA } from '../data/socialLinks';
import {
  generateRandomCloudFormation,
  type PackedFormation,
} from '../particles/ParticleTargetGenerator';
import { buildAchievementsTimelineFormation } from './achievementsTimeline';
import {
  buildContactSealFormation,
  buildRoyalCrownFormation,
  buildShieldSigilFormation,
} from './contactSeal';
import { buildHeroNameFormation } from './heroName';
import { buildProfileSilhouetteFormation } from './profileSilhouette';
import { buildProjectCardFormation } from './projectCards';
import {
  buildSkillsNetworkFormation,
  type SkillArcSegment,
  type SkillNodeAnchor,
} from './skillsNetwork';

export interface FormationRegistry {
  formations: Map<string, PackedFormation>;
  skillArcs: SkillArcSegment[];
  skillNodes: SkillNodeAnchor[];
}

export function buildFormationRegistry(particleCount: number): FormationRegistry {
  const formations = new Map<string, PackedFormation>();

  formations.set('scatter', generateRandomCloudFormation(particleCount, 42));
  formations.set('hero', buildHeroNameFormation(PROFILE_CONTENT, particleCount));
  formations.set(
    'about',
    buildProfileSilhouetteFormation(PROFILE_CONTENT, particleCount)
  );

  const { formation: skillsFormation, arcs, nodes } = buildSkillsNetworkFormation(
    SKILLS_DATA,
    particleCount
  );
  formations.set('skills', skillsFormation);

  PROJECTS_CONTENT.forEach((proj, idx) => {
    const buf = buildProjectCardFormation(proj, idx, particleCount);
    formations.set(buf.id, buf);
    if (idx === 0) {
      formations.set('projects', buf);
    }
  });

  formations.set(
    'achievements',
    buildAchievementsTimelineFormation(
      ACHIEVEMENTS_HEADING,
      ACHIEVEMENT_RECORDS,
      particleCount
    )
  );
  formations.set(
    'contact',
    buildContactSealFormation(SOCIAL_CONTACT_DATA.heading, particleCount)
  );
  formations.set('crown', buildRoyalCrownFormation(particleCount));
  formations.set('shield', buildShieldSigilFormation(particleCount));

  return {
    formations,
    skillArcs: arcs,
    skillNodes: nodes,
  };
}
