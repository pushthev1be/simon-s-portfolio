---
name: itch-pack-release
description: >
  Package game assets into a ready-to-upload itch.io release: zip, cover, labelled GIFs, page text, README, license and
  viewer, in one folder. Use whenever the user says "make an itch pack", "package this for itch", asks for a cover image,
  page description, tags or screenshots for itch.io, or wants a v2 of a pack. Covers sprite, pixel-art and 3D packs. Not for
  uploading a playable game.
---

# itch.io pack release

The goal is one folder the user can open, upload and paste from.

## Output

```
<PackName>_itch/
  <PackName>.zip          what buyers download
  itch_page.md            setup choices + text to paste, with [ file.gif ] where each GIF goes
  page_media/
    cover_630x500.png     exactly 630x500
    *.gif / *.png         description GIFs, screenshots
```

Inside the zip, one top folder with `README`, `LICENSE.txt`, the assets, and a viewer HTML that opens offline. If a pack has
both pixel and 3D versions, make **two separate zips**. A playable browser demo is another zip with `index.html` at its root.

## Workflow

1. **Set the scope from the brief.** Work out the item list, view, size, and animation states. Buyers use these in real games,
   so include states and not just stills. For a v2, keep v1's scale, naming and anchor points so the two fit together.
2. **Show a sample first.** Render one finished item plus an animation and let the user react before doing the rest. View it
   at 100% and enlarged: is it readable at real size, clearly pixel art if it claims to be, with enough contrast and detail?
3. **Build everything**, then the media:
   - Keep description GIFs at most **560 px wide**; wider ones get shrunk and the pixels blur. Scale pixel art by whole
     numbers with nearest-neighbour.
   - Label the GIFs, one per item or group, on the page background colour.
   - Wide scenes go in the screenshot column.
   - The cover should show the best items large. It is seen tiny in search results.
4. **Write the page** from the template below. Count items and animations from the built files, never from the plan.
5. **Check it** with the list below, then unzip a copy and open the viewer to confirm it works as a buyer would get it.
6. **Hand over**: the folder path, what to upload where, and any decision left to the user.

## Check before upload

- The page text has no gaps, placeholders or TODOs, and every image it names exists.
- The cover is 630x500. No more than 10 tags.
- Every description GIF has more than one frame and is 560 px wide or less.
- The zip opens, has one top folder, and holds a README and a license with real terms.
- No junk in the zip: `.blend1`, `.pyc`, `.log`, `.DS_Store`, `Thumbs.db`, `.env`, `__pycache__`, `.git`.
- No empty files, and nothing extra beside the upload files.

## Things that are the user's call

- **License.** Ask once if it isn't given, and never ship a placeholder.
- **Price.** Suggest one with a reason.
- **Uploading and publishing.** Prepare everything; the user posts it.

Designs must be original. Lookalikes of film, game or brand characters can't be sold.

## Page template

```
# itch.io page: {Pack title}

## Setup
- Title: {Pack title}
- Kind of project: Assets. Classification: {Sprites | Tilesets | 3D Models}
- Cover image: page_media/cover_630x500.png
- Upload: {Pack}.zip ({size} MB)
- Pricing: {suggestion and one-line reason}
- Theme: background {hex}, text {hex}, button and link colour {hex}
- Screenshots: {files}
- Tags (up to 10): {tags}

## Tagline
{One sentence: what it is, how many, the main selling point.}

## Description
{Two sentences on what someone can build with it.}

**{N} designs · {N} animations · {size or format} · {view or engine note}**
[ {hero}.gif ]

**{GROUP}**
{What is included and which states it has.}
[ {group}.gif ]

**WHAT'S IN THE ZIP**
- {Folders and formats}
- {Manifest, anchors, frame sizes}
- {viewer}.html: open it in a browser to see every animation

**HOW TO USE**
{Three short steps: download, drag into the engine, the one setting that matters.}

**LICENSE**
{The real terms, same as LICENSE.txt}
```
