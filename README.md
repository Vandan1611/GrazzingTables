# E-commerce Website Template

A one-page, mobile-first website for a small business that sells packages or services. It is built with plain HTML, CSS and JavaScript in three files. There is no framework and no build step: open `index.html` and it works.

The page has six parts: a header with a sticky nav and a calm hero, three package cards (choose 2, 3 or 4 items), a menu of dishes, an inquiry button, an "Our Story" section, and a footer with contact details next to a display of platters on risers. The look is light and quiet, with soft neutrals, one sage green accent, serif headings and a sans-serif body.

This is a **base site**. All names, prices, photos and links are placeholders in `[brackets]`. As you scroll, each dish's platter fills piece by piece in the menu, then the platters settle onto the risers in the footer (see [Scroll animation](#scroll-animation)).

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
| Dish photos | `images/motion/` | One single piece per dish, cut out: `piece-vada-pav.png`, `piece-dabeli.png`, … The platter in each menu tile fills with 9 of them |
| Add or remove a dish | `index.html`, block `2b. MENU` | Copy or delete one whole `<li class="menu-item">` block, then change its `data-dish` name and `<h4>` text (see [Pieces per platter](#pieces-per-platter-and-the-dish-names)) |
| Sliders | Automatic | On phones and tablets (under 992 px), Packages and each menu group become swipe sliders with dots. Desktop shows normal grids. To turn a row into a normal grid, remove `slider` from its `class` and delete its `data-slider` attribute |
| Portfolio photos | `images/portfolio/` | Save as `event-1.jpg`, `event-2.jpg`, … (portrait 4:5, about 800 × 1000 px). Edit each caption and `alt` text in `index.html`, block `2c. PORTFOLIO`. Copy or delete a `<figure>` to add or remove an event |
| Packages | `index.html`, block `2. PACKAGES` | Each card says "Choose any 2 / 3 / 4 items". Edit the text, list lines and `[$000]` prices |
| Empty platter | `images/motion/platter.png` | One empty rectangular platter, cut out (see [Swap in real photos](#swap-in-real-photos)) |
| Footer display | `images/motion/table-final.jpg` | Your finished display, shot vertically (4:5). The platters settle on the risers, then fade into this photo. Which dish sits on which riser: see [The risers](#the-risers-in-the-footer) |
| Business name, links, contacts | `index.html` | Search for `[` to find every placeholder (see [Make it yours](#make-it-yours)) |

The menu starts with these dishes. Rename, add or remove them freely:

| Group | Dishes | `data-dish` names (also the photo names) |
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
├── motion.css                  Scroll animation styles, platters and the footer display
├── images/
│   ├── placeholder-story-1.svg     Story photo 1 (4:5 portrait)
│   ├── placeholder-story-2.svg     Story photo 2 (4:5 portrait)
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
| 2c | Portfolio | `portfolio` | Photos of past tables `portfolio-item-1` … `portfolio-item-6` |
| 3 | Inquiry | `inquire` | Short text and the large button `inquiry-button` |
| 4 | Our Story | `story` | Text plus photos `story-image-1` and `story-image-2` |
| 5 | Footer | `site-footer` | Riser display `footer-display`, text panel `footer-panel`, button `footer-inquiry-button`, contact list |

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

Write a short description of each story photo in its `alt` text. The dish and display photos are set up differently: see [Swap in real photos](#swap-in-real-photos).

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

The animation tells the story of your real display: platters fill up in the menu, then settle onto tiered risers in the footer. It is built for phones first; desktop shows the same story, larger. The code lives in its own two files, `motion.js` and `motion.css`.

| Section | What happens |
|---|---|
| Menu | Each dish tile shows an empty platter, seen at a 3/4 angle. As you scroll, 9 pieces drop onto it one by one, back row first, in 3 rows of 3 |
| Footer | Filled platters fly in from the sides and settle onto three risers at different heights, lowest riser first. Flowers and leaves then drop into place around them. Then your final display photo (`table-final.jpg`) fades in and everything fades into it |

The scroll position drives everything, so scrolling back up empties the platters again. With "reduce motion" turned on in the system settings, nothing moves: the menu shows full platters and the footer shows the finished display.

### Swap in real photos

Put the files in `images/motion/` with exactly these names. Nothing in the code needs to change: when a file exists it is used, and when it is missing the SVG placeholder from `images/motion/placeholders/` shows instead.

| File | What it is | Good size |
|---|---|---|
| `piece-<dish>.png` | **One single piece** of a dish, cut out on a transparent background, for example `piece-vada-pav.png` (one vada pav) or `piece-manchurian.png` (one small bowl) | 300 × 300 px |
| `platter.png` | One empty rectangular platter, cut out on a transparent background | 900 × 600 px |
| `risers.png` | Optional: your empty risers, portrait 4:5 | 1200 × 1500 px |
| `decor-flower.png`, `decor-leaf.png` | One flower and one leafy sprig, cut out on a transparent background, same 3/4 angle. Any other name works too, for example `decor-rose.png` | 300 × 300 px |
| `table-final.jpg` | Your finished display, shot vertically (portrait 4:5) | 1200 × 1500 px |

Shooting tips, so everything fits together:

- **Same angle for everything:** a 3/4 view, from slightly above (about 30–45°). Shoot the platter, every piece and the final display from that angle.
- **Pieces:** shoot each piece on its own, centred, with its base near the bottom of the square. Pieces of different dishes should be cropped the same way, so they look the same size on the platter.
- **Platter:** fill the 3:2 frame, with the long side left to right and the front edge near the bottom.
- **Keep PNGs small:** run them through a compressor such as TinyPNG. A menu platter shows only about 300 px wide.

### Pieces per platter and the dish names

At the top of `motion.js`:

```js
pieces: 9,       // pieces on one platter
rows: 3,         // in this many rows (9 in 3 rows = 3 per row)

dishes: {
  'vada-pav': {}, 'dabeli': {}, /* … */
  'lassi': { pieces: 6, rows: 2 }   // example: a different count for one dish
},
```

- **Different count for one dish:** give it its own `pieces` and `rows`, as in the `lassi` example.
- **New dish:** add a menu tile in `index.html` with its own `data-dish` name (for example `data-dish="pav-bhaji"`), add `'pav-bhaji': {}` to `dishes`, and add `images/motion/piece-pav-bhaji.png`. Names are lowercase, with `-` between words.
- **Fill timing:** `fill: { from: 0.9, to: 0.35 }` means a platter starts filling when its top reaches 90% down the screen and is full by 35%.

### The risers in the footer

```js
display: {
  platterWidth: 0.3,
  risers: [
    { y: 0.30, from: 0.30, to: 0.70, dishes: ['gulab-jamun'] },
    { y: 0.56, from: 0.14, to: 0.86, dishes: ['vada-pav', 'dabeli'] },
    { y: 0.83, from: 0.04, to: 0.96, dishes: ['manchurian', 'noodles', 'cupcake'] }
  ]
}
```

- **Which dishes go where:** edit each riser's `dishes`, left to right. Any number per riser works.
- **Line them up with your photo:** `y` is the height of the riser's top edge, `from` and `to` are its left and right ends, all as shares of the display (0 = top or left, 1 = bottom or right). Adjust them until the platters sit where the platters are in `table-final.jpg`. Then the final fade looks seamless.
- **Platter size:** `platterWidth` is one platter's width as a share of the display width.
- **Garland:** `garland` lays a neat row of leaves along the front edge of every riser (pointing out from the middle) with a flower at every other gap, so the gaps between levels look full. Make `spacing` smaller for a fuller garland, set `flowerEvery: 1` for a flower in every gap, or `garland: null` to turn it off.
- **Extra flowers and leaves:** `decor` is empty by default. Add one line per piece with its `type` (the file name, `decor-<type>.png`), position `x`/`y`, `size`, `turn` (rotation) and `flip` (mirror). `front: false` tucks it behind the platters, `front: true` puts it in front. The format is shown in the comment above it.
- To keep the platters on top of the photo instead of fading them out, set `finalPhoto: { hideObjects: false }`.

### Switch the fly-in style

```js
flyStyle: '3d-tilt',   // tilted, slightly larger, long shadow while flying (default)
flyStyle: 'flat',      // no tilt and no size change; only the shadow moves
```

### How it works

The menu platters live inside their tiles, so they swipe along with the sliders. The flying platters live in the motion layer, `<div id="motion-layer">`. That layer is fixed to the screen and sits **between** the backgrounds and the content:

```
z-index 10   sticky header
z-index 2    .layer-content    text, cards, photos, buttons
z-index 1    #motion-layer     the flying platters
z-index 0    #footer-display   the risers
(no z-index) page and section backgrounds
```

- Platters pass **under** text, cards and buttons, and the layer never blocks a click (`pointer-events: none`).
- Each platter's spot on the risers comes from the position of `#footer-display`, recalculated on load, on resize, when images or fonts load and when the page height changes.
- Only `transform` and `opacity` change, inside `requestAnimationFrame`, with a passive scroll listener. Platters that are full or empty are skipped, so only the ones on screen do any work.
- Piece photos load once the page has finished loading, or on the first scroll.
- In the browser console, `SiteMotion.config` shows the settings and `SiteMotion.refresh()` rebuilds after a change.

**One rule keeps this working.** Do not give a `<section>` or the `<footer>` its own `z-index`, `transform`, `filter` or `opacity`. Any of those would lock that section's background and text into a single layer, and the platters could no longer pass between them. Put such styles on the inner `.layer-content` element instead.

The browser console shows "404" messages for the photo files that don't exist yet. That is how the page checks for them, and the messages go away once the files are added.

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
| Under 600 px | Cards and menu tiles look frosted; each menu tile is framed. The footer display (4:5) runs full width above the panel. |
| Under 992 px | Packages, each menu group (Savory, Desserts, Beverages) and the Portfolio are swipe sliders with dots. |
| 768 px and up | Header becomes one row: name left, links right. Footer panel gets more padding. |
| 992 px and up | Three package cards side by side with wide gaps. Story text on the left, photos on the right. Footer display on the left, panel on the right (below 992 px the display sits above the panel). |

Type and spacing scale with the screen using `clamp()`, so there are no sudden jumps between sizes.

## Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section`, `footer`, with one `h1` and ordered headings below it.
- A "Skip to content" link appears on the first press of the Tab key.
- Every link and button shows a visible outline when reached with the keyboard.
- Buttons that open a new tab say so to screen readers ("opens in a new tab").
- The motion layer and decorative lines are hidden from screen readers.
- Text colors were chosen for readable contrast on the page background, including white text on the accent buttons.
- The "reduce motion" system setting is respected: menu platters show full, nothing flies, and the finished display shows in the footer.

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
- [ ] Rename the dishes and add one cut-out piece per dish to `images/motion/` (`piece-<dish>.png`).
- [ ] Replace the two story photos and write their `alt` text.
- [ ] Add `platter.png` and your vertical `table-final.jpg`, then line the risers up with the photo (see [The risers](#the-risers-in-the-footer)).
- [ ] Update `<title>` and `<meta name="description">`.
- [ ] Add a real favicon (replace the empty `<link rel="icon">`).
- [ ] Check the page on a real phone.
- [ ] Clear any test values: run `Site.db.clear()` in the console.

## Not included yet

- A server-side database. Local storage stands in for now.
- An inquiry form on the page itself. The button links to an outside form.
- Shopping cart, checkout or payments.
- Analytics, cookie banner, sitemap or social share images.

## Package builder and inquiry form

Visitors can browse freely. Building a package is optional:

1. **Pick a package:** tap a package card. It gets a "Selected" tag.
2. **Pick dishes:** checkmarks appear on the menu tiles. Each category is limited by the package; full categories go grey.
3. **Bottom bar:** shows the package and progress, with an Inquire button. It's hidden until a package is picked.
4. **Inquiry form:** name, phone, date, guests and message. The package and dishes picked above show as a summary over the form, and are included in the inquiry.

The selection lasts for the visit; refreshing the page starts fresh.

**Settings** are at the top of `flow.js`:

| Setting | What it is |
|---|---|
| `WEB3FORMS_KEY` | Your access key from [web3forms.com](https://web3forms.com). Inquiries arrive at the email you signed up with. Until it's set, "Send" asks visitors to use WhatsApp. |
| `WHATSAPP_NUMBER` | Country code + number, digits only (1 = USA). |
| `SERVICES` | The switch above the packages (Ready-to-Serve / Styled Table): each one's `label`, `minGuests`, the `note` under the cards (`{min}` becomes the minimum guests) and the extra `priceLine` under each price. |

**Package limits** are on each package card in `index.html`: `data-savory="3" data-desserts="1" data-beverages="1"`. Change them together with the text line on the card. Dish categories come from the menu group ids (`menu-savory`, `menu-desserts`, `menu-beverages`).
