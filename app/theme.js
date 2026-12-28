import { defineTheme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug } from '../astryx-themes';

const red = '#c4122f';
const blue = '#123a8c';

export const theme = defineTheme({
  name: 'link-downloader',
  extends: themes[defaultThemeSlug],
  tokens: {
    '--color-accent': red,
    '--color-text-accent': red,
    '--color-text-primary': blue,
    '--color-text-secondary': blue,
    '--color-background-body': '#ffffff',
    '--color-background-surface': '#ffffff',
    '--color-background-card': '#ffffff',
  },
});
