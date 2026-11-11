/* ============================================================
   DATA FILE — edit this file to update content.
   No backend needed. Just save and refresh.
   ============================================================ */

/* PHOTOS now live in content/photos.json — edit them at /admin */

/* ── RATES (customer estimate tool) ─────────────────────────
   Each item: { label, price, tag?, unique? }
     price  0 + tag "quoted" / "at cost" = listed, but priced separately
     unique true = can only be added once (no quantity)
   ──────────────────────────────────────────────────────────── */
const DEPOSIT_PCT = 50;

const RATES = [
  { group: "Portrait", items: [
    { label: "Portrait Session — 1 hr, 1 look",   price: 250 },
    { label: "Portrait Session — 2 hrs, 1 look",  price: 350 },
    { label: "Portrait Session — 2 hrs, 2 looks", price: 400 },
    { label: "Portrait Session — 4 hrs, extended", price: 650 },
  ] },
  { group: "Event coverage", items: [
    { label: "Event Coverage — up to 3 hrs", price: 400 },
    { label: "Event Coverage — up to 5 hrs", price: 650 },
    { label: "Event Coverage — full day",    price: 1000 },
  ] },
  { group: "Add-ons", items: [
    { label: "Printed Photo Album",           price: 150, tag: "from" },
    { label: "Rush delivery (under 7 days)",  price: 100, tag: "+", unique: true },
    { label: "Studio rental",                 price: 0,   tag: "at cost", unique: true },
    { label: "Video & commercial",            price: 0,   tag: "quoted", unique: true },
  ] },
];

/* ── VIDEOS ──────────────────────────────────────────────────
   Each entry:
   {
     title:      "Video Title",
     thumb:      "images/thumb.jpg",     // thumbnail image path
     embedUrl:   "https://www.youtube.com/embed/VIDEO_ID",
                 // YouTube: https://www.youtube.com/embed/VIDEO_ID
                 // Vimeo:   https://player.vimeo.com/video/VIDEO_ID
     type:       "YouTube" | "Vimeo"
   }
   ──────────────────────────────────────────────────────────── */
const VIDEOS = [
  {
    title: "Cinematic Portrait Film",
    thumb: "images/video-thumb-1.jpg",
    embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    type: "YouTube",
  },
  {
    title: "Brand Campaign Reel",
    thumb: "images/video-thumb-2.jpg",
    embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    type: "YouTube",
  },
  {
    title: "Editorial Series",
    thumb: "images/video-thumb-3.jpg",
    embedUrl: "https://player.vimeo.com/video/76979871",
    type: "Vimeo",
  },
];

/* ── PRODUCTS ────────────────────────────────────────────────
   Each entry:
   {
     title:    "Product Name",
     price:    "$37",
     tag:      "Presets" | "Guide" | "Bundle" | etc.
     img:      "images/product-1.jpg",
     buyUrl:   "#",   // replace with Gumroad / Stripe link
     desc:     "One-line description"
   }
   ──────────────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    title: "Signature Preset Pack",
    price: "$37",
    tag: "Presets",
    img: "images/product-placeholder-1.jpg",
    buyUrl: "#",
    desc: "My full cinematic Lightroom preset collection.",
  },
  {
    title: "Photography Ebook",
    price: "TBD",
    tag: "Ebook",
    img: "images/product-placeholder-2.jpg",
    buyUrl: "#",
    desc: "The full photography guide — light, composition, and the edit.",
  },
  {
    title: "Videography Ebook",
    price: "TBD",
    tag: "Ebook",
    img: "images/product-placeholder-3.jpg",
    buyUrl: "#",
    desc: "The full videography guide — movement, color, and cinematic storytelling.",
  },
];
