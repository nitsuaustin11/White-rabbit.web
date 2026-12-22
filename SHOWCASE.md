# Showcase: how each project chat adds its page

`showcase/` is the page austin opens on a laptop to show a project to someone in seconds:
a plain list, then one presentation page per project (title, problem, solution, screenshots).

**One project = one JSON file + one image folder.** Chats work in parallel because no two chats edit the same file.

| You may edit | Nothing else |
|---|---|
| `data/showcase/<slug>.json` | not another project's file |
| `assets/showcase/<slug>/` | not `showcase/`, `data/site.json`, or any page |

## Steps
1. Get the repo with push access (cloud chat: `add_repo` for `nitsuaustin11/White-rabbit.web`, access `push`, then clone. Claude Code: clone or pull it).
2. `git fetch origin showcase && git checkout -B showcase origin/showcase`. **Work on `showcase`, never on `main`.** Pushing to `main` publishes the site and costs Netlify credits.
3. Find your slug in `data/showcase/_list.json` and open its file. It already has a draft: correct it, don't start over.
4. Add 2 to 5 images to `assets/showcase/<slug>/`: `01-name.jpg`, 1600 px wide, under 600 KB. The first one is the big image on the title screen, so pick the clearest. Take real screenshots of the real product. Label any render or mockup in its caption ("Concept render").
   Videos work too: a silent `.mp4` (H.264, 1280 px wide, 10 to 20 seconds, under 8 MB) plus a poster `.jpg` with the same name. It loops on the page. Crop out browser tabs and cut loading time.
5. Run `python3 tools/check_showcase.py <slug>` until it prints OK.
6. Look at your page: `python3 -m http.server 8000`, open `http://localhost:8000/showcase/#<slug>` at 1440 x 900.
7. Commit **only your own paths**, then push:
   ```
   git add data/showcase/<slug>.json assets/showcase/<slug>
   git commit -m "showcase/<slug>: <what changed>"
   git pull --rebase origin showcase && git push origin showcase
   ```
   Push rejected? Another chat pushed first. Run the last line again. Never force-push.

**New project, not in the list:** create `<slug>.json` with the same fields, and add the slug to one group in `_list.json`. That is the only shared file: pull right before you edit it, and push right after.

**No push access:** reply with the finished JSON in a code block and send austin the images. The main website chat adds them.

## Fields
| Field | Shown as | Rule |
|---|---|---|
| `name`, `kind` | Title, small red line above it | `kind`: "App · Relationships" |
| `tagline` | One bold sentence, also in the list | What it does for the user. Max 140 characters |
| `status` | Status | Idea, Prototype, In progress, Built, Live, Published, Complete, or empty |
| `proof` | Proof | Something a stranger can check. Empty if there is none |
| `next` | Next milestone | Outcome and month. Empty if undecided |
| `problem` | Problem it solves | The user's struggle, 1 to 2 sentences |
| `solution` | The solution | How this fixes it, 1 to 2 sentences |
| `who` | Who it is for | The customer |
| `how` | How it works | Steps or parts, plain words |
| `built` | What exists today | Only what is real now |
| `needs` | What it needs next | Partners, parts, manufacturing. Optional |
| `links` | Buttons | `{"text","url"}`. A working demo or store page goes first |
| `shots` | Images | `{"src","caption"}`, `src` starts at `assets/` |
| `keywords` | Search only | Extra words austin might type |
| `ready` | Hidden | `true` once every fact and image is checked |

Empty fields are hidden on the page. Long fields (`problem` to `needs`) stay under 320 characters.

## Writing
- Write for someone reading over austin's shoulder: short, plain, no jargon.
- Be honest. Never present planned work as finished, and never invent users, sales or results. Leave the field empty and tell austin what is missing.
- **This repo and site are public.** Check every screenshot too: never show Break Free, blood pressure or other health readings, or personal habit streaks. No health, legal or financial details, contact details, passwords or customer names. For an unreleased invention, say what it does for the user, not how it works inside: publishing the mechanism can cost patent rights.

## Publishing (main website chat only, when austin says "publish")
`python3 tools/check_showcase.py`, then one merge of `showcase` into `main` and one push. `showcase/?check` lists what each project still needs.
