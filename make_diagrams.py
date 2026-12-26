"""Draws the two README diagrams as SVG (diagrams as code).

Run:  python docs/images/source/make_diagrams.py
Then open each .svg in a browser and save it as docs/images/<name>.png (1.5x scale).
"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from svgkit import *

# ======================= 1. PROCESS FLOW (swimlanes) =======================
s = SVG(1840, 560)
s.lane(20, 20, 1800, 260, "Person", "#fbfdfc", GREEN)
s.lane(20, 280, 1800, 260, "RestyleCV (in the browser)", BLUE_BG, BLUE)
Y, Z = 160, 400
s.pill(150, Y, 150, 46, "Opens RestyleCV")
s.box(345, Y, 160, 66, ["Adds the CV", "upload Word or PDF,", "or paste the text"])
s.diamond(570, Y, 160, 110, ["Read", "correctly?"])
s.box(810, Y, 170, 66, ["Picks a format", "28 looks, own CV in each"])
s.box(1030, Y, 170, 66, ["Edits if wanted", "text · photo · colors · lists"])
s.box(1240, Y, 160, 66, ["Downloads", "Word file or PDF"])
s.diamond(1465, Y, 190, 120, ["What next?"])
s.pill(1720, Y, 130, 46, "Closes the app")
s.box(345, Z, 180, 70, ["Reads the CV", "name · contact · sections ·", "jobs · bullet points"], stroke=BLUE)
s.box(570, Z + 85, 200, 50, ["Shows the text to correct"], stroke=BLUE)
s.box(810, Z, 180, 70, ["Draws all previews", "layout · pages · colors"], stroke=BLUE)
s.box(1030, Z, 180, 70, ["Updates the page", "page breaks · undo"], stroke=BLUE)
s.box(1240, Z, 180, 70, ["Writes the file", "opens the Word file again", "and compares the text"], stroke=BLUE)
s.arrow([(225, Y), (263, Y)])
s.arrow([(345, Y + 33), (345, Z - 37)])
s.arrow([(435, Z), (470, Z), (470, Y), (488, Y)])
s.arrow([(650, Y), (723, Y)], label="yes", label_at=(684, Y - 16))
s.arrow([(570, Y + 55), (570, Z + 58)], label="no", label_at=(570, 250))
s.arrow([(670, Z + 85), (695, Z + 85), (695, Z), (718, Z)], label="saved", label_at=(695, Z + 44))
s.arrow([(810, Z - 46), (810, Y + 35)], both=True)
s.arrow([(895, Y), (943, Y)])
s.arrow([(1030, Z - 46), (1030, Y + 35)], both=True)
s.arrow([(1115, Y), (1158, Y)])
s.arrow([(1240, Y + 33), (1240, Z - 37)])
s.arrow([(1330, Z), (1465, Z), (1465, Y + 62)], label="file is ready", label_at=(1465, 310))
s.arrow([(1560, Y), (1653, Y)], label="done", label_at=(1606, Y - 16))
s.arrow([(1465, Y - 60), (1465, 74), (1030, 74), (1030, Y - 35)], label="keep editing", label_at=(1250, 74))
s.arrow([(1465, Y - 60), (1465, 48), (810, 48), (810, Y - 35)], label="another format", label_at=(930, 48))
s.arrow([(1465, Y - 60), (1465, 32), (345, 32), (345, Y - 35)], label="a new CV", label_at=(560, 32))
open(HERE / "process-flow.svg", "w").write(s.render())

# ======================= 2. ARCHITECTURE =======================
a = SVG(1480, 510)
for x, label in [(110, "People"), (345, "Interfaces"), (715, "Core"), (1085, "AI models"), (1330, "Data")]:
    a.add(f'<text x="{x}" y="36" text-anchor="middle" font-family="{FONT}" font-size="12" font-weight="700" '
          f'letter-spacing="1.5" fill="{MUTED}">{label.upper()}</text>')
a.add(f'<rect x="215" y="56" width="970" height="400" rx="16" fill="#fcfdfe" stroke="{BLUE}" stroke-width="1.8" stroke-dasharray="8 6"/>')
a.text(700, 484, "One HTML file in the person's own browser. A security rule blocks every connection to other computers.", size=14, weight=600, color=BLUE)
a.box(110, 270, 150, 60, ["Person", "with a CV"], fill=GREEN_BG, stroke=GREEN, r=26)
a.box(345, 170, 190, 80, ["First page", "add the CV · photo ·", "pick a format"])
a.box(345, 370, 190, 80, ["CV page", "toolbar · sections ·", "download"])
a.group(490, 84, 450, 352, "Processing", "#f7faff", BLUE)
for y, lines in [(150, ["1 · Read (read.js)", "Word, PDF or text → name, sections, jobs, bullet points"]),
                 (230, ["2 · Templates (templates.js)", "28 looks: fonts, colors, columns, photo"]),
                 (310, ["3 · Pages (page.js)", "places the text and breaks it into pages"]),
                 (390, ["4 · Word file (word.js)", "real text, columns, colors and photo"])]:
    a.box(715, y, 410, 56, lines, stroke=BLUE)
for y in (150, 230, 310):
    a.arrow([(715, y + 28), (715, y + 50)])
a.box(1085, 270, 150, 74, ["None", "no AI is used"], fill="#fafafa", stroke=LINE, dash="5 4")
a.box(1330, 150, 210, 60, ["The person's CV file", "Word, PDF or copied text"])
a.box(1330, 270, 210, 60, ["Browser storage", "only with \"Remember my CV\""], dash="5 4")
a.box(1330, 390, 210, 60, ["Finished CV", "Word file or PDF"])
a.arrow([(185, 255), (248, 200)])
a.arrow([(185, 285), (248, 345)])
a.arrow([(440, 170), (508, 155)])
a.arrow([(449, 364), (508, 320)], both=True)
a.arrow([(1225, 140), (922, 140)], label="read in the browser", label_at=(1070, 140))
a.arrow([(1330, 229), (1330, 205), (942, 205)], dashed=True, both=True, label="optional", label_at=(1070, 205))
a.arrow([(920, 390), (1223, 390)], label="download", label_at=(1070, 390))
open(HERE / "architecture.svg", "w").write(a.render())
print("written")
