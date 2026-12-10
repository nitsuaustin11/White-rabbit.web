# White Rabbit — austin's site

Plain static site (HTML + one stylesheet). No build step, no dependencies.

| Page | Folder | Notes |
|---|---|---|
| Home | `index.html` | |
| Mastery plan | `mastery/` | public overview of goals and system |
| Game Plan | `game-plan/` | for Dad; `noindex`, not in the menu, share by link |
| Portfolio | `portfolio/` | one card per project with an honest status chip |
| The Shopping | `shopping/` | chapter 1 in a book-style reader; illustrations live in `assets/shopping/` |
| Services | `services/` | handyman and installation services with starting prices and a Netlify quote form (`services/thanks/` after sending) |
| Tiny House | `tiny-house/` | photos, renderings and specs of the White Rabbit Living build |
| Golf | `mastery/golf/` | item page drawn from `data/modules/golf.json` by `assets/module.js` |
| Résumé | `resume/` | `Austin-Bradshaw-Resume.pdf` is the downloadable copy |
| Links | `links/` | link-tree page; add a line per link |

Shared look lives in `assets/style.css`.

## Updating
- Edit the page's `index.html` directly. Cards and rows are plain HTML blocks to copy.
- Résumé change: edit `resume/index.html`, then regenerate the PDF (print the page to PDF, Letter, 0.7 in margins).
- Add a social link: copy one `<a>` line in `links/index.html`.

## Hosting
Works as-is on Netlify or GitHub Pages (all links are relative). Netlify: connect this repo, no build command, publish directory `/`.

## Privacy choices
No phone, email, health numbers or lab values are published. Add contact details to `resume/index.html` only if wanted.


## Updating the site

Module chats update the site through `data/site.json` only. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Branches

- `pending`: where every change goes first. Pushing here does not rebuild the live site.
- `main`: the live site. Netlify rebuilds on every push, so `pending` is merged into it only when Austin says to publish.
