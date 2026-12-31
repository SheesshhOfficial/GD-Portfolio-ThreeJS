/// <reference types="vite/client" />

declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module 'virtual:portfolio-gallery-index' {
  import type { GalleryExhibit } from './types/portfolio';
  const index: readonly GalleryExhibit[];
  export default index;
}
