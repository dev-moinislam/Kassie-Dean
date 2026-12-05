// Builds the site: wraps each file in pages/ with the shared head, header and footer.
// Run:  node build.mjs      (writes index.html, workouts.html, ... next to this file)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Paste a form service URL here (for example a Formspree form endpoint) to make
// the newsletter, plan and collab forms send. Left empty, they say "not connected yet".
const FORM_ENDPOINT = '';

const YT = 'https://www.youtube.com/@kassieedean';
const YT_SUB = `${YT}?sub_confirmation=1`;
const IG = 'https://www.instagram.com/kassiedean_/';
const root = dirname(fileURLToPath(import.meta.url));

const NAV = [
  ['workouts', 'workouts.html', 'Workouts'],
  ['programs', 'programs.html', 'Free programs'],
  ['recipes', 'recipes.html', 'Recipes'],
  ['journal', 'journal.html', 'Journal'],
  ['about', 'about.html', 'About'],
  ['collab', 'collab.html', 'Work with me'],
];

const navLinks = (active) => NAV.map(([key, href, label]) =>
  `<li><a href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');

const header = (active) => `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container site-header__row">
    <a class="wordmark" href="index.html">Kassie Dean</a>
    <nav class="nav" aria-label="Main">
      <ul class="nav__links">${navLinks(active)}</ul>
      <a class="btn btn--primary btn--sm" href="programs.html#seven-day">Start free plan</a>
    </nav>
    <details class="menu">
      <summary>Menu</summary>
      <div class="menu__panel">
        <ul>${navLinks(active)}</ul>
        <a class="btn btn--primary" href="programs.html#seven-day">Start the free 7-day plan</a>
      </div>
    </details>
  </div>
</header>`;

const footer = () => `
<footer class="site-footer">
  <div class="container">
    <div class="footer__top">
      <h2>New routines and recipes, in your inbox.</h2>
      <form class="form form--inline" data-form="newsletter" data-success="You’re in. Check your inbox to confirm." action="${FORM_ENDPOINT || '#'}" method="post">
        <input type="hidden" name="list" value="newsletter">
        <div class="field">
          <label for="footer-email">Email address</label>
          <input id="footer-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com">
        </div>
        <button class="btn btn--primary" type="submit">Subscribe</button>
        <p class="form__status" role="status"></p>
      </form>
    </div>
    <div class="footer__cols">
      <div><h3>Move</h3><ul><li><a href="workouts.html">All workouts</a></li><li><a href="programs.html">Free programs</a></li><li><a href="programs.html#seven-day">7-day beginner plan</a></li></ul></div>
      <div><h3>Eat</h3><ul><li><a href="recipes.html">Recipes</a></li><li><a href="journal.html">Journal</a></li></ul></div>
      <div><h3>Kassie</h3><ul><li><a href="about.html">About</a></li><li><a href="collab.html">Work with me</a></li><li><a href="collab.html#enquire">Contact</a></li></ul></div>
      <div><h3>Follow</h3><ul><li><a href="${YT}" target="_blank" rel="noopener">YouTube</a></li><li><a href="${IG}" target="_blank" rel="noopener">Instagram</a></li></ul></div>
    </div>
    <div class="footer__legal">
      <p>© 2026 Kassie Dean</p>
      <p>Talk to a doctor before starting a new exercise routine. Stop if anything hurts.</p>
    </div>
  </div>
</footer>
<script src="site.js" defer></script>`;

const page = (meta, body) => `<!DOCTYPE html>
<html lang="en" data-form-endpoint="${FORM_ENDPOINT}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${meta.title}</title>
  <meta name="description" content="${meta.desc}">
  <meta property="og:title" content="${meta.title}">
  <meta property="og:description" content="${meta.desc}">
  <meta property="og:image" content="assets/${meta.image || 's-EO9DN4qeq5w.jpg'}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://api.fontshare.com/v2/css?f[]=sentient@300,400&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="site.css">
</head>
<body>
${header(meta.nav)}
<main id="main">
${body.replaceAll('{{YT}}', YT).replaceAll('{{YT_SUB}}', YT_SUB).replaceAll('{{IG}}', IG).replaceAll('{{FORM}}', FORM_ENDPOINT || '#')}
</main>
${footer()}
</body>
</html>
`;

for (const file of readdirSync(join(root, 'pages')).filter((f) => f.endsWith('.html'))) {
  const src = readFileSync(join(root, 'pages', file), 'utf8');
  const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error(`${file}: missing the meta comment on line 1`);
  writeFileSync(join(root, file), page(JSON.parse(m[1]), src.slice(m[0].length)));
  console.log('built', file);
}
