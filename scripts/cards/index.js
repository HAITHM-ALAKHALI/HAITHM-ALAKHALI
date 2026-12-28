/**
 * Card registry — the implemented cards, in profile order (01 → 10).
 */

import { headerCard } from './header.js';
import { aboutCard } from './about.js';
import { stackCard } from './stack.js';
import { statsCard } from './stats.js';
import { languagesCard } from './languages.js';
import { activityCard } from './activity.js';
import { projectsCard } from './projects.js';
import { researchCard } from './research.js';
import { linksCard } from './links.js';
import { footerCard } from './footer.js';

export const CARD_MODULES = [
  headerCard,
  aboutCard,
  stackCard,
  statsCard,
  languagesCard,
  activityCard,
  projectsCard,
  researchCard,
  linksCard,
  footerCard,
];
