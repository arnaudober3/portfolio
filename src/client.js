import { localTime, sceneAt } from './scene.js';

// Runs in <head>, before first paint. `now` is only replaced by the dev server.
export function start(place, now = () => localTime(new Date(), place.timeZone)) {
  const root = document.documentElement;

  const paint = () => {
    const { vars, air, wall } = sceneAt(now(), place);
    for (const name in vars) root.style.setProperty('--' + name, vars[name]);
    root.dataset.air = air;
    document.querySelector('meta[name=theme-color]').content = wall;
    const year = document.getElementById('year');
    if (year) year.textContent = now().year;
  };

  document.addEventListener('DOMContentLoaded', () => {
    paint();

    const toast = document.querySelector('.toast');
    const status = document.querySelector('[role=status]');
    let hide;
    const say = (title, text, bad) => {
      toast.querySelector('b').textContent = title;
      toast.querySelector('small').textContent = text;
      toast.classList.toggle('bad', bad);
      toast.classList.add('on');
      status.textContent = title + ': ' + text;
      clearTimeout(hide);
      hide = setTimeout(() => { toast.classList.remove('on'); status.textContent = ''; }, 2800);
    };

    document.addEventListener('click', async (event) => {
      const copy = event.target.closest('[data-copy]');
      if (copy) {
        const { copy: url, name } = copy.dataset;
        try {
          await navigator.clipboard.writeText(url);
          say('Link copied', name, false);
        } catch {
          say('Couldn’t copy', url.replace('https://', ''), true);
        }
        return;
      }
      const link = event.target.closest('a[target=_blank]');
      if (link) {
        link.classList.add('busy');
        setTimeout(() => link.classList.remove('busy'), 1300);
      }
    });
  });

  document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });
  addEventListener('pageshow', (event) => { if (event.persisted) paint(); });
  setInterval(paint, 60000);
  paint();
}
