"""Check link and fragment targets in the generated, JavaScript-free pages."""
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.ids = Counter()
        self.links = set()
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        if tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])


def inspect(root):
    pages = {path: Document(path) for path in root.rglob("*.html")}
    if root / "index.html" not in pages:
        raise SystemExit(f"No built homepage in {root}. Run npm run build first.")

    # The lazy Gallery renders these after hydration; all other HTML fragments
    # should point at an ID in the actual static file.
    gallery_fragments = {"main-content", "selected-work", "project-index"}
    link_count = 0
    problems = []
    for path, page in sorted(pages.items()):
        route = "/" + path.relative_to(root).as_posix().removesuffix("index.html")
        for name, count in sorted(page.ids.items()):
            if count > 1:
                problems.append(f"{route}: duplicate id {name!r}")
        for link in sorted(page.links):
            url = urlsplit(urljoin(route, link))
            if url.scheme or url.netloc:
                continue
            link_count += 1
            target = (root / unquote(url.path).lstrip("/")).resolve()
            if not target.is_relative_to(root):
                problems.append(f"{route}: {link!r} points outside the build")
                continue
            if target.is_dir():
                target /= "index.html"
            if not target.is_file():
                problems.append(f"{route}: {link!r} points at a missing file")
                continue
            fragment = unquote(url.fragment)
            if not fragment or target.suffix != ".html":
                continue  # For example, MP4 timestamp fragments are handled by the player.
            if url.path == "/" and url.query == "view=gallery" and fragment in gallery_fragments:
                continue
            if fragment not in pages[target].ids:
                problems.append(f"{route}: {link!r} points at a missing anchor")

    for problem in problems:
        print(problem)
    if problems:
        raise SystemExit(1)
    print(f"Verified {link_count} internal links and fragment targets across {len(pages)} built pages.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dist", nargs="?", type=Path, default=Path("dist"))
    inspect(parser.parse_args().dist.resolve())
