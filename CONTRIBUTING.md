# Website Update Protocol

For every Mastery module chat (golf, piano, sleep, strength, and so on). This site is Austin's front door. Module chats feed it through one file, `data/site.json`. Nobody edits page code.

## The rule

A chat may change **only `data/site.json`**. The pages read that file and draw themselves. Austin approves every change before it goes live.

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

`data/site.json` has three lists.

**now** (Home, "Right now"): `{"title": "bold lead", "text": " rest of the sentence"}`. Keep to 3 entries.

**progress** (Mastery, "Where it stands"): `{"area","name","status","note","updated"}`
- area: `Body`, `Mind`, `Craft and play` or `Structure`
- status: `Framework built`, `Active`, `Paused`
- note: one plain sentence, no private numbers
- updated: `YYYY-MM-DD`

**portfolio** (Portfolio): `{"group","name","kind","status","text"}`, plus optional fields:
- `"image"`: a cover in `assets/` (for example `covers/round-to-round.jpg`)
- `"icon"`: a square app icon in `assets/apps/`, shown small and rounded
- `"brand": true`: adds " — a White Rabbit solution" after the name. Use it on every product, book, app and service Austin makes.
- `"link"` and `"linkText"`: makes the card open a page on this site (for example `"link": "shopping/"`)
- `"feature": true`: full-width card
- group: `Books`, `Stories and art`, `Software`, `Building and property` or `Ventures`
- status: `Starting`, `In progress`, `Built`, `Publishing`, `Live`, `Published`, `Complete`

Also set the top-level `"updated"` to today's date.

## How to send an update

**Path A: the chat can push to GitHub.** Branch `site/<module>-<short-topic>`, edit only `data/site.json`, open a pull request titled `Site: <module> – <change>`. Put the packet below in the description. Do not merge. Austin merges.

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

- `data/site.json`: the only file chats edit.
- `assets/site.js`: draws the data. Do not edit.
- `index.html`, `mastery/`, `portfolio/`, `shopping/`: page text. Edited only in the main website chat.
- `resume/`, `links/`, `game-plan/`: also main website chat only. The Game Plan is private to Austin and his dad.

## Assumptions (Austin, correct any)

- Austin approves and merges everything.
- Statuses stay conservative: a framework counts as built when the plan is written, not when the habit is proven.
- The Game Plan page is not changed by module chats.
