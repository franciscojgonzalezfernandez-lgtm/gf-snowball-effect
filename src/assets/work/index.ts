import type { ImageMetadata } from 'astro';
import type { ProjectId, ShotKey } from '../../i18n/work';
import rfDesktop from './ride-flumserberg-desktop.png';
import rfCalendar from './ride-flumserberg-calendar.jpg';
import rfAdmin from './ride-flumserberg-admin.jpg';
import rfEmails from './ride-flumserberg-emails.jpg';
import geoCover from './geomaster-cover.png';
import osDesktop from './javi-os-desktop.webp';
import osMobile from './javi-os-mobile.webp';

/** Screenshot files per project; keys must match `projectMeta[id].shots`. */
export const projectImages: Record<ProjectId, Partial<Record<ShotKey, ImageMetadata>>> = {
  'ride-flumserberg': { cover: rfDesktop, calendar: rfCalendar, admin: rfAdmin, emails: rfEmails },
  geomaster: { cover: geoCover },
  sijou: {},
  'javi-os': { cover: osDesktop, mobile: osMobile },
};
