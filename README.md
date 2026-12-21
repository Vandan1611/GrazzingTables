# E-commerce Website Template

A one-page, mobile-first website for a small business that sells packages or services. It is built with plain HTML, CSS and JavaScript in three files. There is no framework and no build step: open `index.html` and it works.

The page has six parts: a header with a sticky nav and a calm hero, three package cards (choose 2, 3 or 4 items), a menu of dishes, an inquiry button, an "Our Story" section, and a footer with contact details next to a table that builds itself as you scroll. The look is light and quiet, with soft neutrals, one sage green accent, serif headings and a sans-serif body.

This is a **base site**. All names, prices, photos and links are placeholders in `[brackets]`. Cups, fillings and flowers fly across the page while you scroll and land on that table (see [Scroll animation](#scroll-animation)).

| Phone | Desktop |
|---|---|
| <img src="docs/screenshots/mobile.png" alt="Full page on a phone" width="220"> | <img src="docs/screenshots/desktop.png" alt="Full page on a desktop" width="560"> |

## Contents

- [Edit names and photos (start here)](#edit-names-and-photos-start-here)
- [Quick start](#quick-start)
- [What is in the repo](#what-is-in-the-repo)
- [Page sections](#page-sections)
- [Make it yours](#make-it-yours)
- [Design tokens](#design-tokens)
- [Scroll animation](#scroll-animation)
- [Local storage "database"](#local-storage-database)
- [Fade-in](#fade-in)
- [Responsive layout](#responsive-layout)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Browser support](#browser-support)
- [Publish with GitHub Pages](#publish-with-github-pages)
- [Go-live checklist](#go-live-checklist)
- [Not included yet](#not-included-yet)

## Edit names and photos (start here)

Most changes are a name in `index.html` or a photo dropped into a folder. Photos need **exactly** the file name shown; until a photo exists, a placeholder shows in its place.

| What | Where | How |
|---|---|---|
| Dish names | `index.html`, block `2b. MENU` | Change the text inside each `<h4 class="menu-item__name">` |
| Dish photos | `images/menu/` | Save as the name in that dish's `src`, for example `images/menu/vada-pav.jpg` (square, about 600 × 600 px) |
| Add or remove a dish | `index.html`, block `2b. MENU` | Copy or delete one whole `<li class="menu-item">` block, then change its name and `src` |
| Sliders | Automatic | On phones and tablets (under 992 px), Packages and each menu group become swipe sliders with dots. Desktop shows normal grids. To turn a row into a normal grid, remove `slider` from its `class` and delete its `data-slider` attribute |
| Packages | `index.html`, block `2. PACKAGES` | Each card says "Choose any 2 / 3 / 4 items". Edit the text, list lines and `[$000]` prices |
| Cups that fly in | `images/motion/` | `cup-empty.png` plus one filled cup per dish: `item-vada-pav.png`, `item-dabeli.png`, … (see [Swap in real photos](#swap-in-real-photos)) |
| Footer grazing table | `images/motion/table-final.jpg` | Your photo of the finished grazing table. The flying cups land on the table, then fade into this photo |
| Business name, links, contacts | `index.html` | Search for `[` to find every placeholder (see [Make it yours](#make-it-yours)) |

The menu starts with these dishes. Rename, add or remove them freely:

| Group | Dishes | Photo file names |
|---|---|---|
| Savory | Vada Pav, Dabeli, Puff, Veggie Puff Pastry, Manchurian, Noodles, Pasta | `vada-pav`, `dabeli`, `puff`, `veggie-puff`, `manchurian`, `noodles`, `pasta` |
| Desserts | Gulab Jamun, Cupcakes | `gulab-jamun`, `cupcake` |
| Beverages | Lassi, Chaas | `lassi`, `chaas` |

## Quick start

**Option 1: open the file.** Download or clone the repo and double-click `index.html`.

```bash
git clone https://github.com/Vandan1611/GrazzingTables.git
cd GrazzingTables
open index.html        # macOS. On Windows: start index.html
```

**Option 2: run a local server.** Useful when you want a real `http://` address, for example to test on a phone emulator.

```bash
python3 -m http.server 8137 --bind 127.0.0.1
```

Then visit <http://127.0.0.1:8137>. The `--bind 127.0.0.1` part keeps the server reachable from your own computer only.

There is nothing to install. The only outside request the page makes is for two Google Fonts, and it falls back to system fonts when offline.

## What is in the repo

```
.
├── index.html                  Page structure and all placeholder text
├── styles.css                  Colors, fonts, layout (mobile first)
├── script.js                   Local storage, fade-in, footer year
├── motion.js                   Scroll animation and its CONFIG
├── motion.css                  Scroll animation styles and the footer table layout
├── images/
│   ├── placeholder-story-1.svg     Story photo 1 (4:5 portrait)
│   ├── placeholder-story-2.svg     Story photo 2 (4:5 portrait)
│   ├── menu/                       Dish photos go here (placeholder.svg until then)
│   └── motion/                     Real photos for the scroll animation go here
│       └── placeholders/           SVG stand-ins used until the photos exist
├── docs/screenshots/           Pictures used in this README
└── README.md
```

Each file is split into numbered, commented blocks. `styles.css` and `script.js` start with a table of contents, so you can search for a block name such as `7. PACKAGES` and land on the right spot.

## Page sections

Every section, image and button has its own `id` and a class name. Use the ids to find things in `index.html` and as hooks for later JavaScript.

| # | Section | `id` | What it holds |
|---|---|---|---|
| – | Motion layer | `motion-layer` | See-through layer, fixed to the screen, that holds the moving objects |
| 1 | Header | `site-header` | Brand name (`brand-link`) and sticky nav (`site-nav`) |
| 1b | Hero | `hero` | Service area, name, tagline, description, "View packages" link |
| 2 | Packages | `packages` | Heading and three cards: `package-1`, `package-2`, `package-3` |
| 2b | Menu | `menu` | Dish groups `menu-savory`, `menu-desserts`, `menu-beverages` |
| 3 | Inquiry | `inquire` | Short text and the large button `inquiry-button` |
| 4 | Our Story | `story` | Text plus photos `story-image-1` and `story-image-2` |
| 5 | Footer | `site-footer` | Table area `footer-table`, text panel `footer-panel`, button `footer-inquiry-button`, contact list |

The nav links are `nav-packages`, `nav-menu`, `nav-inquire` and `nav-story`. They jump to `#packages`, `#menu`, `#inquire` and `#story`. The page scrolls smoothly and stops just below the sticky header.

Each package card contains, in order: a number (`01`), a name, a short description, a list of what is included, and a starting price. The price always sits at the bottom of the card, so cards with different list lengths still line up.

## Make it yours

Everything you need to change is marked with `[brackets]` in `index.html`. Search the file for `[` to find every placeholder.

### Text

| Placeholder | Where it appears |
|---|---|
| `[Business Name]` | Page title, header, hero, footer panel, copyright line |
| `[Tagline]` | Page title, hero, footer panel |
| `[Description — to be added]` | `<meta name="description">` and the hero |
| `[Service area]` / `[area]` | Small label above the hero name, and the footer |
| `[Packages heading]`, `[Package One]`, `[$000]` … | Packages section |
| `[Short text: …]` | Inquiry section |
| `[Our story heading]`, `[Short story text …]` | Our Story section |
| `[@handle]`, `[number]`, `[email]` | Footer contact list |

### Links

| Link | What to change |
|---|---|
| Inquiry form | Replace `https://example.com/your-inquiry-form`. It appears **twice**: on `inquiry-button` and on `footer-inquiry-button`. Both open in a new tab. |
| Instagram | `href` on `footer-instagram` |
| Phone / WhatsApp | `href` on `footer-phone`. Use `tel:+15551234567` for a phone call or `https://wa.me/15551234567` for WhatsApp (digits only, with country code). |
| Email | `href` on `footer-email`, for example `mailto:hello@yourdomain.com` |

### Photos

Replace the `src` of each image. Keep the `width` and `height` attributes close to the real size of your photo; they stop the page from jumping while images load.

| Image | `id` | Good shape | Notes |
|---|---|---|---|
| Story photo 1 | `story-image-1` | 4:5 portrait | Any shape works; it is cropped to 4:5 |
| Story photo 2 | `story-image-2` | 4:5 portrait | Delete its `<figure>` to show one photo only |

Write a short description of each story photo in its `alt` text. The footer table photos are set up differently: see [Swap in real photos](#swap-in-real-photos).

### Packages

To change a card, edit the text inside its `<article>`. To add or remove a line in "what's included", add or remove an `<li class="package-card__item">`. To add a fourth card, copy a whole `<article>` block and give it new ids (`package-4`, `package-4-name`, and so on).

## Design tokens

All colors, fonts and spacing live at the top of `styles.css` in block `1. DESIGN TOKENS`. Change a value there and the whole page follows.

| Token | Value | Used for |
|---|---|---|
| `--color-bg` | `#FAF8F4` | Page background (warm ivory) |
| `--color-bg-soft` | `#F4F0E8` | Subtle band behind the inquiry section |
| `--color-surface` | `#FFFFFF` | Package cards |
| `--color-text` | `#2A2926` | Main text |
| `--color-muted` | `#6B675F` | Secondary text |
| `--color-line` | `#E2DCD0` | Thin lines and borders |
| `--color-accent` | `#55705F` | **The one accent color** (sage green): buttons, short rules, dots |
| `--color-accent-dark` | `#435A4C` | Accent on hover |
| `--font-serif` | Cormorant Garamond, then Georgia | Headings |
| `--font-sans` | Jost, then Helvetica / Arial | Body text, labels, buttons |
| `--gutter` | `clamp(1.5rem, 7vw, 6rem)` | Open space at the left and right edges |
| `--section-space` | `clamp(5.5rem, 16vw, 10rem)` | Space above and below each section |
| `--content-width` | `66rem` | Widest the content gets |
| `--text-width` | `34rem` | Widest a text block gets |

To re-theme the site, change `--color-accent` and `--color-accent-dark`. If you pick a light accent, check that white button text is still easy to read on it.

To change fonts, edit the Google Fonts `<link>` in `index.html` and the two `--font-*` tokens.

## Scroll animation

As the visitor scrolls, small objects (cups, fillings, flowers) move across the page and build a finished table in the footer. The code lives in two files of its own, `motion.js` and `motion.css`, so the base site stays separate.

| Section | What happens |
|---|---|
| Header / hero | A few empty cups float gently near the left and right edges |
| Packages | The other cups fly in one by one and line up in two lanes at the screen edges |
| Inquiry | The cups fill one after another (the empty image crossfades into the filled image) |
| Our Story | Flowers drop in between the cups |
| Footer | Everything lands on its spot on the table. If your grazing table photo (`table-final.jpg`) exists, the landed cups then fade into it |

The scroll position drives every step, so scrolling back up plays it in reverse. While they fly, objects are tilted, slightly larger and cast a long soft shadow. When they land they lie flat, at normal size, with a tight shadow.

### Swap in real photos

Put the files in `images/motion/` with exactly these names. Nothing in the code needs to change: when a file exists it is used, and when it is missing the SVG placeholder from `images/motion/placeholders/` shows instead.

| File | What it is | Good size |
|---|---|---|
| `cup-empty.png` | The empty cup, shot from directly overhead, transparent background | 400 × 400 px |
| `item-<name>.png` | A filled cup, for example `item-vada-pav.png`. Same angle, same framing as the empty cup, transparent background | 400 × 400 px |
| `decor-<name>.png` | A flower or other decor, for example `decor-flower.png`, transparent background | 300 × 300 px |
| `surface.jpg` | The table surface (the checkerboard tiles), square | 1200 × 1200 px |
| `table-final.jpg` | Your photo of the finished grazing table, from above. Shown once every cup has landed. It is cropped to a square for a 4 × 4 grid, so keep the table centred | 1200 × 1200 px |

Tips for the photos:

- Crop every cup the same way, so the cup fills about the same share of each image. Then empty and filled versions line up during the crossfade.
- Keep PNGs small. Each cup shows at about 90 px wide, so 400 px is enough even on sharp phone screens. Run them through a compressor such as TinyPNG.
- The item names are vada-pav, dabeli, puff, veggie-puff, manchurian, noodles, pasta, gulab-jamun, cupcake, lassi and chaas. To add or rename one, see the next section.
- For the smoothest finish, set `layout` (next section) so each cup's grid spot matches where that dish sits in your table photo.
- To keep the cups on top of the photo instead of fading them out, set `finalPhoto: { hideObjects: false }` in `motion.js`.

### Change the grid, the items and their positions

Everything is set in the `CONFIG` object at the top of `motion.js`.

```js
grid: { rows: 4, cols: 4 },

layout: [
  ['vada-pav',    'dabeli',      'lassi',       'puff'],
  ['manchurian',  'gulab-jamun', 'noodles',     'veggie-puff'],
  ['pasta',       'cupcake',     'chaas',       'vada-pav'],
  ['dabeli',      'noodles',     'gulab-jamun', 'manchurian']
],

items: { 'vada-pav': {}, 'dabeli': {}, /* … */ },
```

- **Grid size:** change `grid`. The table keeps square cells, so a 4 × 6 grid makes a wider table.
- **Which item goes where:** edit `layout`, one line per row, top row first. The same item can appear many times. Use `''` for an empty cell. If the grid is bigger than `layout`, the pattern repeats.
- **New item:** add its name to `items` (for example `'pav-bhaji': {}`), use it in `layout`, and add `images/motion/item-pav-bhaji.png`. Names are lowercase with `-` between words. To give one item a different empty cup (a glass for drinks, say), write `'lassi': { empty: 'images/motion/glass-empty.png' }`.
- **Flowers:** `decor` lists each flower and where it sits, in grid units. `{ type: 'flower', row: 0.5, col: 0.5 }` is the point between the first four cups. For another kind of decor, add it to `decorTypes` (for example `leaf: {}`) and add `images/motion/decor-leaf.png`.
- **Phones:** under 600 px wide, `phone.grid`, `phone.layout`, `phone.decor` and `phone.floaters` are used instead (3 × 3 by default, smaller objects, shorter paths).
- **Hero cups:** `floaters` sets how many empty cups float in the hero and where (fractions of the screen).
- **Timing:** `timing` sets when each stage starts and ends. Each end point can be a section (`'#story'`), a section with its own screen position (`{ el: '#site-footer', at: 1 }`), `'table'` (the whole table is on screen) or a number from 0 to 1 (a share of the total scroll).

### Switch the fly-in style

```js
flyStyle: '3d-tilt',   // tilted, larger, long shadow while flying (default)
flyStyle: 'flat',      // no tilt and no size change; only the shadow lifts
```

### How it works

The motion layer `<div id="motion-layer">` is fixed to the screen and sits **between** the backgrounds and the content:

```
z-index 10   sticky header
z-index 2    .layer-content   text, cards, photos, buttons
z-index 1    #motion-layer    the moving objects
z-index 0    #footer-table    the table surface
(no z-index) page and section backgrounds
```

- Objects pass **under** text, cards and buttons, so they never cover them, and they travel along the screen edges.
- The layer has `pointer-events: none`, so every link and button keeps working.
- Each object's final spot comes from the position of `#footer-table`. Positions are recalculated on load, on resize, when images or fonts load and when the page height changes.
- Only `transform` and `opacity` change, inside `requestAnimationFrame`, with a passive scroll listener. Layout is never read while scrolling.
- Empty cups load first. Filled cups and flowers load once the page has finished loading, or on the first scroll.
- With "reduce motion" turned on in the system settings, nothing flies: the finished table is shown in the footer straight away.
- In the browser console, `SiteMotion.config` shows the settings and `SiteMotion.refresh()` rebuilds after a change.

**One rule keeps this working.** Do not give a `<section>` or the `<footer>` its own `z-index`, `transform`, `filter` or `opacity`. Any of those would lock that section's background and text into a single layer, and objects could no longer pass between them. Put such styles on the inner `.layer-content` element instead.

The browser console shows "404" messages for the real photo files that do not exist yet. That is how the page checks for them, and the messages go away once the files are added.

## Local storage "database"

There is no server and no real database yet. For now the site uses the browser's local storage through a small wrapper called `SiteDB` (block 1 of `script.js`). All data is saved as JSON under one key, `site-db:v1`:

```json
{
  "content": { "brandName": "Maison Example", "inquiryUrl": "https://forms.example.com/abc" },
  "inquiryClicks": { "count": 3, "lastAt": "2026-12-20T19:15:02.123Z", "lastButton": "inquiry-button" }
}
```

It stores two things.

**1. Content overrides.** Elements in `index.html` carry `data-content="key"` (their text) or `data-content-href="key"` (their link). If a value is saved for that key, it replaces the placeholder when the page loads. If nothing is saved, the HTML stays as written.

| Key | Changes |
|---|---|
| `brandName` | Header, hero, footer name, copyright line, browser tab title |
| `tagline` | Hero and footer tagline, browser tab title |
| `description` | Hero description |
| `serviceArea` | Hero label and footer service area |
| `inquiryUrl` | Both inquiry buttons |
| `instagramHandle`, `instagramUrl` | Instagram text and link |
| `phone`, `phoneUrl` | Phone text and link |
| `email`, `emailUrl` | Email text and link |

**2. Inquiry click log.** Every click on an inquiry button adds one to a counter and records the time and which button was used.

Try it in the browser console:

```js
Site.setContent('brandName', 'Maison Example');   // save and apply
Site.setContent('inquiryUrl', 'https://forms.example.com/abc');
Site.db.get('inquiryClicks');                     // read the click log
Site.db.all();                                    // everything that is saved
Site.resetContent();                              // remove overrides, reload
Site.db.clear();                                  // wipe everything
```

Things to know:

- **Local storage lives in one browser on one device.** A value you save is not seen by any other visitor. For the real launch, type your content into `index.html`. Treat the overrides as a way to preview copy.
- Do not store private data in it. Anything saved there can be read by any script on the page.
- Saved text is applied with `textContent`, so it can never inject HTML. Saved links are applied only when they start with `http:`, `https:`, `mailto:` or `tel:`.
- If local storage is blocked (some private modes), `SiteDB` falls back to memory for that visit and the page still works.
- Only `SiteDB` touches storage. To move to a real database later, rewrite that one block and keep its `get`, `set`, `remove`, `all` and `clear` methods.

## Fade-in

Besides the scroll animation, text fades in gently.

- The hero fades in once when the page opens (a CSS animation, no JavaScript).
- Any element with the class `fade-in` fades in once when it enters the screen. `script.js` adds `has-fade` to `<html>` and then `is-visible` to each element, using `IntersectionObserver`.
- Without JavaScript, everything is simply visible.
- If the visitor has "reduce motion" turned on in their system, there is no fade and no smooth scrolling.

There is no parallax, slider or other effect.

## Responsive layout

Styles are written for phones first. Two breakpoints add the wider layouts at the bottom of `styles.css` (block `12. DESKTOP LAYOUT`).

| Width | What changes |
|---|---|
| Under 768 px | Header stacks: name on top, links below. Cards stack in one column, narrower than the screen. Story text sits above the two photos. |
| Under 600 px | The scroll animation uses a smaller 3 × 3 table with fewer, smaller objects, peeking from the edges. Cards and menu tiles look frosted. |
| Under 992 px | Packages and each menu group (Savory, Desserts, Beverages) are swipe sliders with dots. |
| 768 px and up | Header becomes one row: name left, links right. Footer panel gets more padding. |
| 992 px and up | Three package cards side by side with wide gaps. Story text on the left, photos on the right. Footer table on the left, panel on the right (below 992 px the table sits above the panel). |

Type and spacing scale with the screen using `clamp()`, so there are no sudden jumps between sizes.

## Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section`, `footer`, with one `h1` and ordered headings below it.
- A "Skip to content" link appears on the first press of the Tab key.
- Every link and button shows a visible outline when reached with the keyboard.
- Buttons that open a new tab say so to screen readers ("opens in a new tab").
- The motion layer and decorative lines are hidden from screen readers.
- Text colors were chosen for readable contrast on the page background, including white text on the accent buttons.
- The "reduce motion" system setting is respected: no flying objects, and the finished table shows in the footer.

Remember to write real `alt` text for the story photos when you replace them.

## Performance

- Three small files, no libraries, no build step.
- `script.js` loads with `defer`, so it never blocks the page from drawing.
- Fonts use `preconnect` and `display=swap`: text shows at once in a fallback font and swaps when the web font arrives. Only four weights are loaded.
- Images below the first screen use `loading="lazy"` and `decoding="async"`, and every image has `width` and `height` so the layout does not shift.
- The placeholder images are tiny SVG files.

When you add real photos, export them at a sensible size (story photos around 800 px wide, the animation images as listed in [Swap in real photos](#swap-in-real-photos)) and prefer WebP or AVIF. Large photos are the easiest way to make this page slow.

## Browser support

Current versions of Chrome, Edge, Safari and Firefox, on phone and desktop. The page uses CSS custom properties, `clamp()`, `aspect-ratio`, `inset` and `IntersectionObserver`. Where a newer feature is missing there is a fallback: `100svh` falls back to `100vh`, and without `IntersectionObserver` the content is shown without the fade.

## Publish with GitHub Pages

The site is static, so GitHub Pages can host it for free.

1. On GitHub, open the repo's **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick the `main` branch and the `/ (root)` folder, then **Save**.
4. After a minute the site is live at `https://vandan1611.github.io/GrazzingTables/`.

All paths in the project are relative, so it works from that sub-folder without changes.

## Go-live checklist

- [ ] Replace every `[bracketed]` placeholder in `index.html` (search for `[`).
- [ ] Set the real inquiry form link in **both** buttons.
- [ ] Set the Instagram, phone or WhatsApp, and email links.
- [ ] Rename the dishes and add their photos to `images/menu/`.
- [ ] Replace the two story photos and write their `alt` text.
- [ ] Add the real cup, filling, flower and surface photos to `images/motion/` (see [Swap in real photos](#swap-in-real-photos)).
- [ ] Update `<title>` and `<meta name="description">`.
- [ ] Add a real favicon (replace the empty `<link rel="icon">`).
- [ ] Check the page on a real phone.
- [ ] Clear any test values: run `Site.db.clear()` in the console.

## Not included yet

- A server-side database. Local storage stands in for now.
- An inquiry form on the page itself. The button links to an outside form.
- Shopping cart, checkout or payments.
- Analytics, cookie banner, sitemap or social share images.
