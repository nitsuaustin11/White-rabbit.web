# Website Update Protocol

For every Mastery module chat (golf, piano, sleep, strength, and so on). This site is Austin's front door. Module chats feed it through one file, `data/site.json`. Nobody edits page code.

## The rule

A chat may change **only `data/site.json`**, plus its own page file in `data/modules/` if its item has a page (for example the golf chat may edit `data/modules/golf.json`). The pages read those files and draw themselves. Austin approves every change before it goes live.

## What may go on the site

Publishable:
- A status change on a module (for example, "Framework built" to "Active").
- A finished or published project, with a one-to-two sentence description.
- A new project, book, build or venture Austin wants shown.
- One plain sentence of progress, with no private numbers.

Never publish, even if Austin asks in the module chat (confirm with him first):
- Health data: lab results, body scan numbers, weight, medications, supplements, diagnoses.
- Legal, financial or tenant matters, addresses, phone numbers, account details.
- Faith, identity or Break Free module content.
- Logs, journals, raw notes, or anything copied from a `-LOG` or `-NOTES` file.
- Anything unfinished presented as finished.

## File shape

`data/site.json` has three lists. Mastery item pages have their own files (see "Item pages" below).

**now** (Home, "Right now"): `{"title": "bold lead", "text": " rest of the sentence"}`. Keep to 3 entries.

**progress** (Mastery, "Where it stands"): `{"area","name","status","note","updated"}`
- area: `Body`, `Mind`, `Craft and play` or `Structure`
- status: `Framework built`, `Active`, `Paused`
- note: one plain sentence, no private numbers
- updated: `YYYY-MM-DD`
- optional `"link"` and `"linkText"`: turns the item into a button to its own page (for example `"link": "mastery/golf/"`)

**portfolio** (Portfolio): `{"group","name","kind","status","text"}`, plus optional fields:
- `"image"`: a cover in `assets/` (for example `covers/round-to-round.jpg`)
- `"icon"`: a square app icon in `assets/apps/`, shown small and rounded
- `"brand": true`: adds " — a White Rabbit solution" after the name. Use it on products that solve a problem (books, Log, Master Counter, the modality library). Not on The Shopping (entertainment), Love Connection, Shelf Finder, or anything in Building and property or Ventures.
- `"link"` and `"linkText"`: makes the card open a page on this site (for example `"link": "shopping/"`) or an outside address starting with `https://` (opens in a new tab, for example an App Store listing)
- `"books"`: a shelf of covers inside one series card, each `{"name","image","status","text"}`
- `"status"` is optional. Leave it out where a status does not apply (Building and property, Ventures).
- `"feature": true`: full-width card
- group: `Books`, `Stories and art`, `Software`, `Building and property` or `Ventures`
- status: `Starting`, `In progress`, `Built`, `Publishing`, `Live`, `Published`, `Complete`

Also set the top-level `"updated"` to today's date.

## Item pages

A mastery item can have its own page at `mastery/<item>/`, drawn by `assets/module.js` from `data/modules/<item>.json`. Golf is the first (`mastery/golf/`). The file holds `updated`, `eyebrow`, `title`, `status`, `lede` and a list of `sections`. Each section has a `type` and a `title`, plus:
- `terms`: `items` of `{"name","text"}` (define words a stranger would not know)
- `stats`: `items` of `{"value","label","note"}`
- `chart`: `unit`, `series` of `{"key","name"}` (at most 2, same unit), `rows` of `{"x","label", <key>: number}`
- `table`: `columns`, `rows` (lists), optional `note`
- `bars`: `items` of `{"label","value"}`, optional `unit`
- `list`: `items` of `{"name","text"}`
- `steps`: `items` of `{"title","text"}`
- `text`: `text`

Numbers come from Austin's own logs, summarized, never copied raw. New item page: copy `mastery/golf/` to `mastery/<item>/`, change `data-module`, add `data/modules/<item>.json`, and set `"link"` on the item in `data/site.json`. That part happens in the main website chat.

## How to send an update

**Path A: the chat can push to GitHub.** Commit to the `pending` branch only, never to `main`. Every push to `main` makes Netlify rebuild the live site, and Austin's Netlify account has limited build credits, so changes collect on `pending` until Austin says to publish. Do not open a pull request (Netlify may build a preview for it, which also uses credits). Start each session with `git fetch origin pending` and commit on top of it. Commit message: `Site: <module> – <change>`, with the packet below in the message body.

**Publishing.** Only when Austin says to publish: merge `pending` into `main` in one push, so the whole batch costs one build.

**Path B: the chat cannot push.** Reply with the packet below. Austin pastes it into the main website chat, which applies it.

## The packet

```
SITE UPDATE PACKET
Module: Piano
Change type: progress | portfolio | now
Action: update | add | remove
Entry (JSON): { "area": "Craft and play", "name": "Piano", "status": "Active", "note": "Practicing daily.", "updated": "2026-12-10" }
Why it is ready to show: Austin has practiced 14 days in a row.
Private check: contains no health, legal, financial, or personal-identifier data. Yes.
```

## Before sending, check

1. Plain words. Any term a stranger would not know is defined.
2. Honest status. Nothing marked Active that is only planned.
3. Passes the private check above.
4. The JSON is valid (commas, quotes). Path A: `python3 -c "import json;json.load(open('data/site.json'))"`.
5. One change per packet.

## File map

- `data/site.json`: the main file chats edit. `data/modules/<item>.json`: an item page, edited by that item's chat.
- `assets/site.js` and `assets/module.js`: draw the data. Do not edit.
- `index.html`, `mastery/`, `portfolio/`, `services/`, `shopping/`, `tiny-house/`: page text. Edited only in the main website chat.
- `resume/`, `links/`, `game-plan/`: also main website chat only. The Game Plan is private to Austin and his dad.

## Assumptions (Austin, correct any)

- Austin approves everything, and decides when `pending` is published to `main`.
- Statuses stay conservative: a framework counts as built when the plan is written, not when the habit is proven.
- The Game Plan page is not changed by module chats.
