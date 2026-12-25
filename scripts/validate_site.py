from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", ROOT / "lite.html", ROOT / "privacy.html"]


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.refs = []
        self.has_title = False
        self.has_description = False
        self.has_canonical = False
        self.has_viewport = False
        self.images_missing_alt = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "title":
            self.has_title = True
        if tag == "meta":
            name = attrs.get("name", "").lower()
            if name == "description" and attrs.get("content"):
                self.has_description = True
            if name == "viewport" and attrs.get("content"):
                self.has_viewport = True
        if tag == "link" and attrs.get("rel") == "canonical" and attrs.get("href"):
            self.has_canonical = True
        if tag == "img" and "alt" not in attrs:
            self.images_missing_alt.append(attrs.get("src", "<unknown>"))
        for name in ("href", "src"):
            if attrs.get(name):
                self.refs.append(attrs[name])


def is_local_reference(ref):
    if ref.startswith(("http://", "https://", "mailto:", "tel:", "#", "javascript:", "data:", "//")):
        return False
    return True


errors = []
for page in PAGES:
    parser = PageParser()
    parser.feed(page.read_text(encoding="utf-8"))
    if not parser.has_title:
        errors.append(f"{page.name}: missing title")
    if not parser.has_description:
        errors.append(f"{page.name}: missing meta description")
    if not parser.has_canonical:
        errors.append(f"{page.name}: missing canonical URL")
    if not parser.has_viewport:
        errors.append(f"{page.name}: missing viewport")
    for src in parser.images_missing_alt:
        errors.append(f"{page.name}: image missing alt text: {src}")
    for ref in parser.refs:
        if not is_local_reference(ref):
            continue
        path = urlparse(ref).path
        if not path:
            continue
        target = (page.parent / path).resolve()
        if not target.exists():
            errors.append(f"{page.name}: broken local reference: {ref}")

if not (ROOT / "robots.txt").exists():
    errors.append("missing robots.txt")
if not (ROOT / "sitemap.xml").exists():
    errors.append("missing sitemap.xml")
if not (ROOT / "social-card.png").exists():
    errors.append("missing social-card.png")
if not (ROOT / "edit.html").read_text(encoding="utf-8").lower().find("noindex") >= 0:
    errors.append("edit.html must remain noindex")

if errors:
    print("Site validation failed:")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print("Site validation passed")
