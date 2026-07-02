// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Single source of truth for the deployed origin.
// OPEN ITEM #1 — rewire the domain by changing this one constant (also mirrored in src/config/site.ts).
const SITE = 'https://dev.tumpreet.com';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'ignore',

  // Instant-feeling navigation: prefetch links as they enter the viewport.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  integrations: [
    mdx(),
    sitemap({
      // OG image endpoints and the 404 aren't content pages.
      filter: (page) => !page.includes('/og/') && !page.endsWith('/404'),
    }),
  ],

  markdown: {
    // Code blocks get a real syntax theme (revisited in the blog phase to match the palette).
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
    },
  },

  build: {
    // Inline small stylesheets, link the rest — keeps critical CSS in the document.
    inlineStylesheets: 'auto',
  },
});
