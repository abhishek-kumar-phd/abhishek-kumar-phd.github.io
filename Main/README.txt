MAIN VERSION
Open index.html to view. With Python 3 installed, run python3 Start-editor.py (Windows: py Start-editor.py) to open the editor. Keep the server running while you edit. Use Download VS Code ZIP to save your updated website. Browser drafts are local.

Publications, patents, and awards are separate editor panels. Choose Page sections to reorder, hide, or add sections. Use Duplicate to add entries. The Research link opens publications. Paper records and figures were sourced from https://abhishek-kumar-phd.github.io/. Original publication and image rights remain with their respective owners.

ABHISHEK KUMAR  /  MECHANICAL DESIGN & HARDWARE R&D

OPEN THE PROJECT

1. Save the ZIP, then extract the entire Main-Version folder. On Windows
   choose Extract All. Do not launch index.html from inside the archive.
2. Open index.html in a modern web browser. Keep assets and the scripts
   beside it. The portfolio runs without accounts, API keys or a build.
3. For full editing, use VS Code > File > Open Folder > Main-Version.
   In Terminal > New Terminal run

     python3 -m http.server 8000 --bind 127.0.0.1

   On Windows you can use py instead of python3. Open
   http://127.0.0.1:8000/ for the site or
   http://127.0.0.1:8000/editor.html for the visual editor.
   Refresh after saving source changes. Ctrl+C stops the preview.

OPENING VIEW

The homepage opens at the portrait, between the slideshow and Selected
work. Links ending in #top, #about and #work open their sections.
To start at the slideshow again, change homeSection in app.js from
'about' to 'top'. The slideshow order stays independent of Selected work.

EDIT WITHOUT CODE

Open editor.html. Pick a section in Editing. Its fields update a live
preview. Choose Fit, Desktop or Phone to check the layout. On smaller
screens use Preview to switch between the controls and the site.

DESIGN TOOLS

- Page sections lists the page in display order. Open a section to move
  or hide it or to edit its content. Adjust Above and Below independently
  from 0 to 180 pixels. Clear either value to restore automatic spacing.
- Choose Add section with a section open to insert a new one just below it.
  Otherwise it goes above Contact. Choose Text, List, Photo left or Photo
  right. For lists, write one entry per line. For photo layouts, select
  Add photo, then add a description and credit. Link text and an https://
  address are optional. You can duplicate or remove any custom section.
  Up to 30 can be added. Use Undo to reverse changes.
- The slideshow and Contact remain at the ends of the page. About opens
  first when visible. The header follows the order and visibility of the
  standard navigation items. New sections can be reached by scrolling.
- Type & margins controls the base font size, heading scale and weight,
  slideshow headline size, line height, letter spacing, margins, maximum
  content width and section spacing. Screen widths of 1000 pixels or less
  use the small-screen margins. Individual Above and Below settings take
  precedence over global spacing. Reset type & margins preserves custom
  sections, individual spacing, colors and font families.
- Fonts & colors sets the font families and site palette. To style a single
  slide, open Device slideshow.

CONTENT

- Device slideshow opens the featured project list. Select a thumbnail to edit the
  headline, introduction, button, photo, image description and credit.
  The slide picture and gallery picture are independent. Copy linked project
  cover resets the slide photo to the first gallery image.
- Use Add slide or Duplicate, then select the linked case study. Use Move up
  or Down to reorder. The first slide leads the showcase. New slides can
  link to any project under Selected work & projects. Use short headlines and Enter for a break.
- Show component labels switches callouts on and off. Under Component
  positions, adjust X and Y using the live preview, then change the text.
  After replacing a photo, reposition or hide any outdated callouts.
- Slide fonts and colors lets you pick heading and body fonts, choose colors
  or type six-digit hex codes. Apply to all slides copies just those styles.
  Check contrast against your new background. Reset styles restores defaults.
- Set Autoplay and Time per slide (4–30 seconds). The editor starts paused.
  Visitors can select a project, use the arrow keys or swipe. Choosing a
  slide or component pauses rotation. Press Play to restart. Reduced-motion
  preferences disable automatic playback on load.
- Fonts & colors sets fonts across the site and colors for the main page sections.
  The sample updates as you edit. Each slide uses its own palette and
  inherits the theme fonts unless overridden. Inter, Space Grotesk and
  Manrope Bold are bundled. Georgia and System use local device fonts.
- Profile changes your name, initials, portrait, résumé PDF and biography.
  The role under your introduction comes from the first entry in Experience.
  Keep that role first. Select the position to jump to Experience.
- Education lists your degrees in About. Edit the degree, school, year
  and focus separately. Visitors can select a degree to read its focus.
  Leave Focus blank for a simple entry. Use Duplicate and Move up to add
  and arrange degrees. The direct link to this section ends in #education.
- Work follows About by default. Its first three projects are featured. Use Move up
  and Down to choose them. All projects shows the complete collection
  and category filters. Under Images, use Replace photo and update the
  description and credit. The first image is the project cover.
- Experience holds the dated roles, awards and intellectual property entries
  shown under Experience. Keep overlapping roles and dates separate.
  Use Duplicate, Remove and the order controls to revise either list.
  Choose a linked case study for each role or select No link to hide it.
- Microfluidics & ECL controls the interactive feature at #ecl. Open
  Chapters to edit the text, choose Chip, Array or Reader, or select
  Photo to use the linked gallery image directly. Select a project and a
  figure to update the View project figure button. To replace the actual
  file, go to Work > Projects > Images. The illustrations are schematic.
  Edit their geometry in ecl.js. Use the original figures for dimensions.
- Skills shows tools for one area at a time. Open Skill groups,
  then select an area to change the title, tools, short example, linked case
  study and preview image. That picture comes from Work > Projects > Images.
  Change it there to update both places. Select No link for a text example.
  The project button opens the gallery on the image shown beside the skill.
- Methods is a collapsible list of examples below Skills by default. Contact and
  Labels hold the remaining copy, links and controls.

AUTOSAVE AND EXPORT

On the private hosted site, use the owner's signed-in browser to open
editor.html. Choose a section, edit it and wait for “Saved to private site”.
The main page will read those changes automatically. Open site shows the
saved portfolio in a new tab. Use Undo and Redo in the current session.
If two windows edit at once, download a copy before loading a newer version.
Restoring the original site replaces the saved content after confirmation.

In this VS Code copy, visit the editor through the local server above.
Changes are stored in this browser, separately for each folder and original
content.js. They update the local portfolio, including open tabs. Clearing
the browser's site data removes the local edits. A new content.js starts a
separate local version. The browser does not write to your VS Code files.

Choose Download VS Code ZIP to keep the entire current website in a new
folder. Extract the ZIP before opening it. Replace your working folder only
after checking the new copy. To move content between editions use Files,
then Download content.js in the source editor, then Import backup in the
destination editor. This backup includes photo and PDF replacements.
A complete ZIP refers to the files in its own assets directory. Keep them
with the code. The hosted storage service is separate from this static copy.

Importing an older single-feature export restores its cover as one slide.
Use Add slide to feature additional projects from that version.
Earlier drafts without Skills, Career or Education receive these sections
on import. Review the project links and degree list. Any custom education
line from an older draft remains in Profile unless you remove it.
A custom Profile skills line moves to Additional skills note. Check which
photos are selected in Skills if you previously rearranged the gallery.

Replacement files in each ZIP are under assets/edits/. Use files under 18 MB.
Use web-sized images. To keep hand-written code short, you can instead put
a file in assets with a new filename and change its src in content.js.
Use paths like assets/lab-photo.jpg. Use a different filename for a new
cover. The original hardware filenames use specific crops or outlines.
Keep paths relative. Use https:// links for publications and profiles.

SOURCE MAP

content.js    Project data in JSON with a window.PORTFOLIO assignment.
index.html    Page structure and original product outlines.
style.css     Palette, spacing, timing and layout. Start at :root.
layout.js     Layout defaults and ranges. The editor exports overrides in
              content.js under layout, including the sections array.
slides.js     Font choices, themes, timers, callouts and slide controls.
ecl.js        Interactive chapters and SVG drawings.
app.js        Sections, filters, gallery interaction and editor preview.
editor.html   Forms, file replacement, undo, redo and preview.
studio.js     Browser autosave and live updates between windows.
package.js    Browser-only ZIP exporter.
assets/       Reviewed portfolio media, résumé, fonts and licenses.

To share a visitor-only version in future, review the PDF, image rights and
contact details. The visitor site needs only index.html, style.css, slides.js, ecl.js, app.js,
layout.js, studio.js, content.js and assets/. Keep the editor and source ZIP in your private copy.

The original photos and design illustrations come from Abhishek Kumar's
portfolio. Individual galleries identify research figures and credits.
The FMEA note is illustrative. Nothing in this folder deploys automatically.

COVER LIGHTING

The handheld reader, bedside instrument and watch each
include two covers. Open Device slideshow in the editor and choose Use dark cover
or Use daylight cover. This changes only that slide. Its original colors
follow the image. Custom colors stay in place until you choose Reset styles.
The white analyzer keeps a dark background for contrast.
The navigation uses the active slide colors until you scroll past the
slideshow, then switches to the main page theme.

To change a project card separately, open Work, choose the project and
replace its first image with the matching file in assets/. Keep the alt
description and credit accurate. The two sets have matching camera angles.

The daylight-*.webp and studio-*.webp files are illustrations based on
Abhishek Kumar's hardware. They illustrate the design intent. Details can
differ from the built instrument. Original photographs and CAD follow
the cover in each gallery. Refer to those sources for engineering details.

The slide and its project can have different covers. Edit the first image
in Work to change a project cover. In Device slideshow, use Copy linked project
cover to match it, or choose a different image. Reset component positions
after changing pictures. Use new filenames for replacement assets.

RESEARCH FIGURES

The ecl- and droplet- assets come from Abhishek Kumar's research.
The channel, four-position array and standalone optics illustrate
related design decisions across distinct devices.
The schematics are illustrative, with no experimental values or clinical
claims. Check the original figure credits and publication permissions
before sharing externally.
