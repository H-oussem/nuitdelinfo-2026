import type { Content } from '@app/shared';

// Single source of truth for the app's content. Both the web app
// (via GET /api/content) and the plain-text renderer read from here.
// Replace this placeholder once the hackathon subject is known.
const content: Content = {
  title: 'Nuit de l\'Info 2026',
  tagline: 'One service, one URL: the same content for browsers and for curl.',
  sections: [
    {
      id: 'about',
      heading: 'About',
      body: 'This is a generic starter skeleton. Replace this content with the project built for the challenge.',
    },
    {
      id: 'usage',
      heading: 'Usage',
      body: 'Open this URL in a browser to get the React app, or run curl on it to get this same content as plain text.',
    },
  ],
};

export function getContent(): Content {
  return structuredClone(content);
}
