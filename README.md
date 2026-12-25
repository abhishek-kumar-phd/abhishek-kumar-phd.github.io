# Abhishek Kumar | Academic Portfolio

This is the private source for the AcadHomepage edition. Open index.html to preview, or edit it in GitHub or VS Code. Edit style.css for the appearance, or replace JPG/PNG images and the résumé PDF in this folder. No build command is needed.

This repository contains the public GitHub Pages edition. Do not add private working files or unpublished research here.

## Public site files

- `index.html` is the full portfolio.
- `lite.html` is the lightweight academic presentation.
- `style.css` contains shared presentation styles; `gallery.js` contains public image interactions.
- `data/profile.json` stores public profile metadata.
- `robots.txt` and `sitemap.xml` support indexing and discovery.
- `edit.html` is an access-controlled editor entry point and remains excluded from indexing.
- `social-card.png` is the dedicated 1200×630 Open Graph and Twitter preview image.
- `privacy.html` documents the no-analytics public-site behavior.

## Validation

Run `python scripts/validate_site.py` locally. Pull requests and pushes to `main` or `improvements` also run link, metadata, alt-text, and HTML validation through GitHub Actions.

AcadHomepage is MIT-licensed; see LICENSE-AcadHomepage.txt.
