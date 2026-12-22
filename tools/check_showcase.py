#!/usr/bin/env python3
"""Check showcase files. Usage: python3 tools/check_showcase.py [slug]"""
import json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent; D = R / "data/showcase"
STATUS = {"Idea", "Prototype", "In progress", "Built", "Live", "Published", "Complete", "Available service", ""}
KEYS = {"name","kind","tagline","status","proof","next","problem","solution","who","how","built","needs","links","shots","keywords","ready","updated"}
bad = []; listed = [s for g in json.loads((D/"_list.json").read_text())["groups"] for s in g["items"]]
if len(set(listed)) != len(listed): bad.append("_list.json: duplicate slug")
for s in ([sys.argv[1]] if len(sys.argv) > 1 else listed):
    f = D / f"{s}.json"
    if s not in listed: bad.append(f"{s}: not in _list.json")
    try: p = json.loads(f.read_text())
    except Exception as e: bad.append(f"{s}: {e}"); continue
    for k in set(p) - KEYS: bad.append(f"{s}: unknown field '{k}'")
    for k in ("name", "kind", "tagline"):
        if not p.get(k): bad.append(f"{s}: '{k}' is empty")
    if p.get("status", "") not in STATUS: bad.append(f"{s}: status must be one of {sorted(STATUS)}")
    if len(p.get("tagline", "")) > 140: bad.append(f"{s}: tagline over 140 characters")
    for k in ("problem","solution","who","how","built","needs"):
        if len(p.get(k, "")) > 320: bad.append(f"{s}: {k} over 320 characters")
    for h in p.get("shots", []):
        i = R / "assets" / h["src"]
        if not i.is_file(): bad.append(f"{s}: missing image assets/{h['src']}")
        elif i.suffix == ".mp4":
            if i.stat().st_size > 8_000_000: bad.append(f"{s}: assets/{h['src']} is over 8 MB")
            if not i.with_suffix(".jpg").is_file(): bad.append(f"{s}: assets/{h['src']} needs a poster .jpg with the same name")
        elif i.stat().st_size > 600_000: bad.append(f"{s}: assets/{h['src']} is over 600 KB")
        if not h.get("caption"): bad.append(f"{s}: {h['src']} has no caption")
    if "[" in json.dumps({k: v for k, v in p.items() if isinstance(v, str)}): bad.append(f"{s}: leftover [placeholder]")
print("\n".join(bad) or "OK"); sys.exit(bool(bad))
