#!/usr/bin/env python3
"""Rebuild the index table in .claude/team/board.md from .claude/team/messages/*.md."""
import pathlib, re

team = pathlib.Path(__file__).resolve().parent.parent
rows = []
for f in sorted((team / "messages").glob("*.md")):
    text = f.read_text()
    head = dict(re.findall(r"^(\w+): *(.*)$", text.split("---")[1], re.M)) if text.startswith("---") else {}
    body = text.split("---", 2)[-1]
    m = re.search(r"Question/request:\s*(.+)", body)
    topic = (m.group(1) if m else body.strip().splitlines()[0] if body.strip() else "").strip()
    topic = topic[:90] + ("…" if len(topic) > 90 else "")
    rows.append((head.get("status", "?"), head.get("id", f.stem), head.get("from", "?"),
                 head.get("to", "?"), head.get("re", ""), topic.replace("|", "/")))

rows.sort(key=lambda r: (r[0] != "OPEN", r[1]))
table = ["| ID | Status | From | To | Re | Topic |", "|---|---|---|---|---|---|"]
table += [f"| {i} | {s} | {fr} | {to} | {re_} | {t} |" for s, i, fr, to, re_, t in rows]
board = team / "board.md"
text = board.read_text()
marker = "## Index (the coordinator updates this after each round)"
board.write_text(text.split(marker)[0] + marker + "\n\n" + "\n".join(table) + "\n")
print(f"{len(rows)} messages, {sum(r[0] == 'OPEN' for r in rows)} open")
