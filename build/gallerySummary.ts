import type { Plugin } from 'vite';
import { ALL_EXHIBITS } from '../src/data/exhibits';
import type { GalleryExhibit } from '../src/types/portfolio';

const galleryModule = 'virtual:portfolio-gallery-index';
const resolvedGalleryModule = '\0' + galleryModule;

// Use the existing evidence catalog as the source of truth, but do not send
// full case notes and recording requirements to a first-screen Gallery visit.
export function gallerySummary(): Plugin {
  return {
    name: 'portfolio-gallery-summary',
    resolveId(id) {
      return id === galleryModule ? resolvedGalleryModule : undefined;
    },
    load(id) {
      if (id !== resolvedGalleryModule) return undefined;
      const summaries: GalleryExhibit[] = ALL_EXHIBITS.map(({
        id, title, shortTitle, subtitle, category, engine, tools, pillarId, badgeLabel,
      }) => ({id,title,shortTitle,subtitle,category,engine,tools,pillarId,badgeLabel}));
      return `export default ${JSON.stringify(summaries)}`;
    },
  };
}
