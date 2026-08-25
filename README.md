# CINEMATIC_SAJU_8 — Website

A dark, cinematic portfolio site built with plain HTML, CSS and JavaScript
(no build step, no frameworks). Three pages: `index.html` (Home),
`portfolio.html`, `contact.html`.

## 1. How to view it

Double-clicking `index.html` works for browsing, but the booking form and a
couple of relative paths behave best when served over HTTP rather than
opened directly as a `file://` page. Any of these work:

- **VS Code**: install the "Live Server" extension, right-click
  `index.html` → "Open with Live Server".
- **Python** (already on most machines):
  ```
  cd site
  python3 -m http.server 8000
  ```
  then open `http://localhost:8000`.
- **Upload as-is** to any static host (see below) — this is the real,
  final way visitors will experience it.

## 2. Hosting it for real

This is a static site, so it works on any static host:

- **Netlify / Vercel**: drag-and-drop the whole `site` folder (or connect
  a Git repo) — no configuration needed.
- **GitHub Pages**: push the contents of `site/` to a repo and enable
  Pages on the `main` branch.
- **Any shared hosting / cPanel**: upload the contents of `site/` into
  `public_html`.

Point your domain at whichever host you choose, and the site is live.

## 3. Connecting the Google Sheet lead capture

The booking form on `contact.html` is fully built and validated, but it
needs one thing from you to start writing rows into a live Google Sheet:

1. Open (or create) the Google Sheet under **mhdevelopers2111@gmail.com**
   that should collect enquiries.
2. In the sheet, go to **Extensions → Apps Script**.
3. Paste a script that reads the posted JSON and appends a row, e.g.:

   ```javascript
   function doPost(e) {
     var sheet = SpreadsheetApp.getActiveSheet();
     var data = JSON.parse(e.postData.contents);
     sheet.appendRow([
       data.timestamp, data.name, data.phone, data.email,
       data.eventType, data.eventDate, data.location, data.message
     ]);
     return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
4. Click **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the deployment URL.
6. Open `site/js/config.js` and paste it into `googleScriptUrl`.

That's it — no other file needs to change. Until step 6 is done, the form
tells visitors clearly that online booking isn't connected yet and offers
one-tap WhatsApp and Email buttons (pre-filled with their enquiry) instead,
so no enquiry is ever lost or silently faked as "sent."

## 4. Editing contact details

Everything — WhatsApp number, phone number, Instagram URL, enquiry email —
lives in one place: `site/js/config.js`. Change it there once and it
updates across all three pages automatically.

## 5. Adding more photos / videos later

- Drop new images into `site/images/full` (and an optional smaller copy
  into `site/images/thumb` for faster grid loading).
- Drop new videos into `site/videos`, plus a poster frame (a still JPG)
  into `site/videos/posters`.
- Copy an existing `<div class="tile">…</div>` block in `portfolio.html`
  and update the `src`, `data-full`, `data-category` and `data-caption`
  attributes. The filter buttons and lightbox pick it up automatically —
  no JavaScript changes needed.

## 6. Project structure

```
site/
├── index.html          Home page
├── portfolio.html       Portfolio page with category filters
├── contact.html          Booking / enquiry page
├── css/style.css         All styling (single stylesheet)
├── js/
│   ├── config.js         Contact details + Google Sheet URL (edit here)
│   └── main.js            Navigation, lightbox, filters, form handling
├── images/
│   ├── full/              Full-size photos (lightbox / hero use)
│   └── thumb/              Smaller versions for grid thumbnails
└── videos/
    ├── *.mp4                Full-quality source videos (lightbox playback)
    ├── posters/               Still-frame thumbnails (shown before video loads)
    └── preview/                Short, muted, low-res loops for hover previews
```

## 7. Notes on the media

All photography and video on the site is the real footage supplied for
this project — nothing is stock or AI-generated. Videos were re-encoded
(H.264 + AAC, streaming-optimized) and images were resized/compressed to
keep the site fast without a visible quality loss. Categories with no
media yet (Weddings, Pre-Wedding on the Portfolio filters) show a clean
"more work coming soon" message rather than being removed, so the filter
set is ready for future shoots.
