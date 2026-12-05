# Kassie Dean website

A ten-page static site for Kassie Dean (Pilates and healthy food creator).

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `workouts.html` | Workout library (filter by length and focus, play in place) |
| `programs.html` | Three free programs with tick-off trackers |
| `recipes.html` | Recipes and habits from her Shorts |
| `journal.html` + `journal-*.html` | Journal and three articles |
| `about.html` | About |
| `collab.html` | Work with me (brand enquiry form) |

## Editing

Edit the files in `pages/`, not the HTML files at the top level. The shared header, footer and `<head>` live in `build.mjs`. After any change, run:

```
node build.mjs
```

Styles are in `site.css`, behaviour (video players, filters, plan trackers, forms) in `site.js`. Pictures are in `assets/`.

## Forms

The newsletter, plan and collab forms need a form service before they send anything. Create a form at a service such as Formspree, paste its endpoint into `FORM_ENDPOINT` at the top of `build.mjs`, and run `node build.mjs`. Until then the forms say sign-up is not connected yet.

## Before going live

- Kassie should read the About page and the three journal articles: they are written in her voice from her video titles and need her own details.
- Add a contact email if she has one for brands.

## Publishing

Upload the whole folder (except `pages/`, `v1-sticker/` and `.hallmark/`, which aren't needed) to any static host, such as Netlify (drag and drop), Vercel or GitHub Pages.

`v1-sticker/` is the first, single-page version, kept for reference.
