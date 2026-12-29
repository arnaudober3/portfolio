// Everything the site says. Run `npm run build` after a change.
export const content = {
  name: 'Arnaud Ober',
  role: 'Lead developer at Regisco',
  url: 'https://arnaudober.com/',
  description: 'Arnaud Ober, lead developer at Regisco. Projects, side builds and where to find me.',
  shareImageAlt: 'A desk by a window on a spring day, with the words: Arnaud Ober, Lead developer at Regisco',

  links: [
    { icon: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/arnaudober/' },
    { icon: 'github', name: 'GitHub', url: 'https://github.com/arnaudober3' },
    { icon: 'youtube', name: 'YouTube', url: 'https://youtube.com/@arnaud_ober' },
  ],

  // status: 'soon', 'released', 'progress' or none. The labels are in `statuses` below.
  // When the game is out: status 'released', and its App Store link in `url`.
  projects: [
    {
      art: 'leaf',
      name: 'Leaf It to Me',
      text: 'A small 2D iPhone game, made with Godot',
      status: 'soon',
      url: 'https://arnaudober3.github.io/leaf-it-to-me/',
    },
    {
      art: 'treasure',
      name: 'Treasure Health',
      text: 'An app for families with aging parents',
      status: 'progress',
      url: 'https://treasurehealth.cloud',
    },
    {
      art: 'clap',
      name: 'Clap et chapitre',
      text: 'Film, series and book reviews',
      url: 'https://clapchapitre.com',
    },
    {
      art: 'nico',
      name: 'La Météo de Nico',
      text: 'Mulhouse weather, written daily',
      url: 'https://lameteodenico.com',
    },
  ],

  statuses: {
    soon: { label: 'App Store soon', icon: 'clock', color: '#F5B27A' },
    released: { label: 'On the App Store', icon: 'download', color: '#8FD6B4' },
    progress: { label: 'In progress', icon: 'wrench', color: '#9CC1F7' },
  },

  missing: {
    title: 'Page not found',
    text: 'This page doesn’t exist, or it has moved.',
    back: 'Back to home',
  },
};
