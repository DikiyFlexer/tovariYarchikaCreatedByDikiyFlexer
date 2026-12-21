from pathlib import Path

root = Path(__file__).resolve().parent
text = (root / "style.css").read_text(encoding="utf-8")
lines = text.splitlines(keepends=True)
print("css lines", len(lines))
(root / "css").mkdir(exist_ok=True)
ranges = {
    "css/layout.css": (1, 225),
    "css/products.css": (226, 477),
    "css/modals.css": (478, 706),
    "css/orders.css": (707, len(lines)),
}
for name, (start, end) in ranges.items():
    chunk = "".join(lines[start - 1:end])
    if not chunk.endswith("\n"):
        chunk += "\n"
    (root / name).write_text(chunk, encoding="utf-8", newline="\n")
    print(name, end - start + 1)

for file in sorted((root / "js").glob("*.js")):
    count = len(file.read_text(encoding="utf-8").splitlines())
    print(file.name, count)
