// All colours, fonts and sizes live here so the whole website
// keeps ONE theme (taken from the hero video: cream + caramel + tomato red).
import { Platform } from 'react-native';

export const colors = {
  cream: '#F4E7D1',      // page background (same as the video background)
  paper: '#FBF4E6',      // card background
  caramel: '#B8662F',    // main accent (the orange wall in the video)
  espresso: '#2B1A10',   // dark text
  tomato: '#C9362B',     // buttons / heart (the red fries box)
  basil: '#4E7A3A',      // success messages (the basil leaves)
  muted: '#7A6552',      // small grey-brown text
  line: '#E2CFB0',       // light borders
};

export const fonts = {
  // Serif for headings, normal system font for body text.
  heading: Platform.select({
    web: 'Georgia, "Times New Roman", serif',
    ios: 'Georgia',
    android: 'serif',
  }),
};

export const MAX_WIDTH = 1100; // page content never gets wider than this
