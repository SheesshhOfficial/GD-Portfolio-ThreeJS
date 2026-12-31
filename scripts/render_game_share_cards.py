"""Render the editorial game share diagrams (requires Pillow and DejaVu Sans)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

PAPER, INK, OLIVE, PANEL, LINE = "#f1f1e8", "#252c22", "#405334", "#e7ebdd", "#b7c4a8"
FONT_PATH = Path("/usr/share/fonts/truetype/dejavu")
PUBLIC = Path(__file__).resolve().parents[1] / "public" / "games"

def render(slug, number, title, sub, band, steps, note):
    frame = Image.new("RGB", (1200, 630), PAPER)
    draw = ImageDraw.Draw(frame)

    def text(x, y, label, size, *, weight="regular", color=INK):
        name = "DejaVuSans-Bold.ttf" if weight == "bold" else "DejaVuSans.ttf"
        font = ImageFont.truetype(str(FONT_PATH / name), size)
        draw.text((x, y), label, fill=color, font=font, anchor="lt")

    draw.rectangle((0, 0, 1200, 12), fill=OLIVE)
    text(68, 62, f"ARCADE  /  GAME {number}", 23, weight="bold", color=OLIVE)
    draw.line((68, 110, 1132, 110), fill=LINE, width=2)
    for i, line in enumerate(title):
        text(64, 151 + 92 * i, line, 78, weight="bold")
    for i, line in enumerate(sub):
        text(68, 352 + 44 * i, line, 29, color=OLIVE)
    draw.rounded_rectangle((696, 145, 1132, 501), radius=10, fill=PANEL, outline=LINE, width=2)
    text(722, 171, band, 17, weight="bold", color=OLIVE)
    for i, (label, detail) in enumerate(steps):
        y = 214 + 81 * i
        draw.rounded_rectangle((721, y, 1107, y + 68), radius=5, fill="#f9f9ef", outline=LINE, width=2)
        text(735, y + 13, f"{i + 1:02d}", 17, weight="bold", color=OLIVE)
        text(775, y + 11, label, 21, weight="bold")
        text(775, y + 38, detail, 15, color=OLIVE)
    text(723, 470, note, 15, color=OLIVE)
    draw.line((68, 540, 1132, 540), fill=LINE, width=2)
    text(68, 564, "ASHISH RANJAN / GAMEPLAY PORTFOLIO", 19, weight="bold", color=OLIVE)
    frame.save(PUBLIC / slug / "share.png", optimize=True)

render("undead-overtime", "03", ["Undead", "Overtime."],
       ["Unity co-op Depot prototype", "Host-owned mission rules"],
       "MISSION FLOW / SCHEMATIC",
       [("Restore power", "Shared interaction clock"),
        ("Hold the depot", "Survive three waves"),
        ("Extract together", "Revive downed teammates first")],
       "Diagram, not gameplay footage")

render("nipun-tarang", "02", ["NIPUN", "Tarang."],
       ["Two Marathi learning games", "Unity and C#"],
       "TWO GAME LOOPS / SCHEMATIC",
       [("Flying Math", "Solve an equation to fly onward"),
        ("Shabd Machine", "Assemble a word from tiles")],
       "No client artwork or footage")
