/* ============================================================
   MAIN JS — sixtrsh.com
   ============================================================ */

/* ── Theme Toggle ───────────────────────────────────────────── */
(function () {
  const html = document.documentElement;
  const btn  = document.getElementById("theme-toggle");

  // Load saved preference, fall back to system preference
  const saved  = localStorage.getItem("sixtrsh-theme");
  const system = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  const initial = saved || system;
  html.setAttribute("data-theme", initial);

  btn.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("sixtrsh-theme", next);
  });
})();

/* ── Custom Skull Cursor ─────────────────────────────────────── */
const cursor = document.getElementById("cursor");

if (window.matchMedia("(pointer: fine)").matches && cursor) {
  // Instant position — skulls don't lag
  document.addEventListener("mousemove", (e) => {
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }, { passive: true });

  // Focus state on interactive elements
  const interactables = "a, button, .photo-item, .product-card, .video-card, input, textarea";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(interactables)) cursor.classList.add("is-hover");
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(interactables)) cursor.classList.remove("is-hover");
  });

  // Click pulse — rotate 45° and scale down, then snap back
  document.addEventListener("mousedown", () => cursor.classList.add("is-click"));
  document.addEventListener("mouseup",   () => cursor.classList.remove("is-click"));
}

/* ── Nav: scroll state + mobile menu ───────────────────────── */
const nav = document.getElementById("nav");
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("nav-links");

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 60);
}, { passive: true });

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("open");
  navLinks.classList.toggle("open");
  document.body.classList.toggle("no-scroll");
});

navLinks.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("open");
    navLinks.classList.remove("open");
    document.body.classList.remove("no-scroll");
  });
});

/* ── Active nav link on scroll ─────────────────────────────── */
const sections = document.querySelectorAll("section[id]");
const navItems = document.querySelectorAll(".nav-link");

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-40% 0px -55% 0px" });

sections.forEach((s) => sectionObserver.observe(s));

/* ── CMS content loaders ────────────────────────────────────── */
let PHOTOS    = [];
let SETTINGS  = {};
let SERVICES  = { services: [], note: "" };
let RATES_DATA = { deposit_pct: 50, groups: [] };

async function loadPhotos() {
  try {
    const res = await fetch("content/photos.json");
    if (res.ok) PHOTOS = (await res.json()).photos || [];
  } catch {}
}

async function loadSettings() {
  try {
    const res = await fetch("content/settings.json");
    if (res.ok) SETTINGS = await res.json();
  } catch {}
}

async function loadServices() {
  try {
    const res = await fetch("content/services.json");
    if (res.ok) SERVICES = await res.json();
  } catch {}
}

async function loadRates() {
  try {
    const res = await fetch("content/rates.json");
    if (res.ok) RATES_DATA = await res.json();
  } catch {}
}

function applySettings() {
  const root = document.documentElement;
  if (SETTINGS.bg_color)   root.style.setProperty("--bg",   SETTINGS.bg_color);
  if (SETTINGS.text_color) root.style.setProperty("--text", SETTINGS.text_color);

  const tagEl = document.getElementById("hero-tagline");
  if (tagEl && SETTINGS.hero_tagline) tagEl.textContent = SETTINGS.hero_tagline;

  const nameEl = document.getElementById("about-name");
  if (nameEl && SETTINGS.about_name) nameEl.textContent = SETTINGS.about_name;

  const bioEl = document.getElementById("about-bio");
  if (bioEl && SETTINGS.about_bio) bioEl.textContent = SETTINGS.about_bio;

  const photoEl = document.getElementById("about-photo");
  if (photoEl && SETTINGS.about_photo) photoEl.src = SETTINGS.about_photo;

  if (SETTINGS.contact_email) {
    const link = document.getElementById("contact-email-link");
    const text = document.getElementById("contact-email-text");
    if (link) link.href = `mailto:${SETTINGS.contact_email}`;
    if (text) text.textContent = SETTINGS.contact_email;
  }

  if (SETTINGS.instagram) {
    const link = document.getElementById("contact-ig-link");
    const text = document.getElementById("contact-ig-text");
    if (link) link.href = `https://instagram.com/${SETTINGS.instagram}`;
    if (text) text.textContent = `@${SETTINGS.instagram}`;
  }

  if (SETTINGS.seo_description) {
    const metaDesc = document.getElementById("meta-desc");
    const ogDesc   = document.getElementById("og-desc");
    if (metaDesc) metaDesc.content = SETTINGS.seo_description;
    if (ogDesc)   ogDesc.content   = SETTINGS.seo_description;
  }

  if (SETTINGS.seo_og_image) {
    const ogImg = document.getElementById("og-image");
    if (ogImg) ogImg.content = SETTINGS.seo_og_image;
  }

  const storeHeadEl = document.getElementById("store-headline");
  if (storeHeadEl && SETTINGS.store_headline) storeHeadEl.textContent = SETTINGS.store_headline;

  const storeDescEl = document.getElementById("store-description");
  if (storeDescEl && SETTINGS.store_description) storeDescEl.textContent = SETTINGS.store_description;
}

function buildServices() {
  const grid   = document.getElementById("capabilities-grid");
  const noteEl = document.getElementById("services-note");
  if (!grid) return;

  (SERVICES.services || []).forEach((svc) => {
    const card = document.createElement("div");
    card.className = "capability-card";

    const title = document.createElement("h3");
    title.className = "capability-name";
    title.textContent = svc.title;

    const desc = document.createElement("p");
    desc.className = "capability-desc";
    desc.textContent = svc.desc;

    card.append(title, desc);
    grid.appendChild(card);
  });

  if (noteEl && SERVICES.note) noteEl.textContent = SERVICES.note;
}

function buildPhotoGrid() {
  const grid = document.getElementById("photo-grid");

  PHOTOS.forEach((photo, index) => {
    const item = document.createElement("div");
    item.className = "photo-item";

    const inner = document.createElement("div");
    inner.className = "photo-inner";

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt || "";
    img.className = "photo-img";
    img.addEventListener("error", () => inner.classList.add("img-error"));

    const overlay = document.createElement("div");
    overlay.className = "photo-overlay";

    inner.append(img, overlay);
    item.appendChild(inner);
    item.addEventListener("click", () => openPhotoLightbox(index));
    grid.appendChild(item);
  });
}

/* ── Build Video Grid ───────────────────────────────────────── */
function buildVideoGrid() {
  const grid = document.getElementById("video-grid");
  VIDEOS.forEach((video) => {
    const card = document.createElement("div");
    card.className = "video-card";
    card.dataset.embed = video.embedUrl;
    card.innerHTML = `
      <div class="video-thumb-wrap">
        <img
          src="${video.thumb}"
          alt="${video.title}"
          loading="lazy"
          class="video-thumb"
          onerror="this.closest('.video-thumb-wrap').classList.add('img-error')"
        />
        <div class="video-play-btn" aria-label="Play video">
          <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28">
            <polygon points="5,3 19,12 5,21"/>
          </svg>
        </div>
        <span class="video-type-badge">${video.type}</span>
      </div>
      <p class="video-title">${video.title}</p>`;
    card.addEventListener("click", () => openLightbox(video.embedUrl));
    grid.appendChild(card);
  });
}

/* ── Build Product Grid ─────────────────────────────────────── */
function buildProductGrid() {
  const grid = document.getElementById("product-grid");
  if (!grid) return; // section replaced by waitlist — skip silently
  PRODUCTS.forEach((product) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img-wrap">
        <img
          src="${product.img}"
          alt="${product.title}"
          loading="lazy"
          class="product-img"
          onerror="this.closest('.product-img-wrap').classList.add('img-error')"
        />
        <span class="product-tag">${product.tag}</span>
      </div>
      <div class="product-body">
        <h3 class="product-title">${product.title}</h3>
        <p class="product-desc">${product.desc}</p>
        <div class="product-footer">
          <span class="product-price">${product.price}</span>
          <a href="${product.buyUrl}" class="btn btn-outline btn-sm" target="_blank" rel="noopener">Buy Now</a>
        </div>
      </div>`;
    grid.appendChild(card);
  });
}

/* ── Lightbox ───────────────────────────────────────────────── */
const lightbox      = document.getElementById("lightbox");
const lightboxEmbed = document.getElementById("lightbox-embed");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev  = document.getElementById("lightbox-prev");
const lightboxNext  = document.getElementById("lightbox-next");

let currentPhotoIndex = -1;

function updatePhotoNav() {
  lightboxPrev.hidden = currentPhotoIndex <= 0;
  lightboxNext.hidden = currentPhotoIndex >= PHOTOS.length - 1;
}

function showPhoto(index) {
  currentPhotoIndex = index;
  const photo = PHOTOS[index];
  const img = document.createElement("img");
  img.src = photo.src;
  img.alt = photo.alt || "";
  lightboxEmbed.replaceChildren(img);
  updatePhotoNav();
}

function openPhotoLightbox(index) {
  lightboxEmbed.classList.add("is-photo");
  showPhoto(index);
  lightbox.classList.add("open");
  document.body.classList.add("no-scroll");
}

function openLightbox(embedUrl) {
  currentPhotoIndex = -1;
  lightboxEmbed.classList.remove("is-photo");
  lightboxEmbed.innerHTML = `<iframe src="${embedUrl}?autoplay=1" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  lightboxPrev.hidden = true;
  lightboxNext.hidden = true;
  lightbox.classList.add("open");
  document.body.classList.add("no-scroll");
}

function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.classList.remove("no-scroll");
  setTimeout(() => {
    lightboxEmbed.innerHTML = "";
    lightboxEmbed.classList.remove("is-photo");
    currentPhotoIndex = -1;
  }, 300);
}

lightboxPrev.addEventListener("click", (e) => { e.stopPropagation(); if (currentPhotoIndex > 0) showPhoto(currentPhotoIndex - 1); });
lightboxNext.addEventListener("click", (e) => { e.stopPropagation(); if (currentPhotoIndex < PHOTOS.length - 1) showPhoto(currentPhotoIndex + 1); });
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });

/* Swipe on lightbox */
let lbSwipeX = 0;
lightbox.addEventListener("touchstart", (e) => { lbSwipeX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - lbSwipeX;
  if (currentPhotoIndex < 0 || Math.abs(dx) < 50) return;
  if (dx < 0 && currentPhotoIndex < PHOTOS.length - 1) showPhoto(currentPhotoIndex + 1);
  if (dx > 0 && currentPhotoIndex > 0) showPhoto(currentPhotoIndex - 1);
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight" && currentPhotoIndex < PHOTOS.length - 1) showPhoto(currentPhotoIndex + 1);
  if (e.key === "ArrowLeft"  && currentPhotoIndex > 0) showPhoto(currentPhotoIndex - 1);
});

/* ── Scroll reveal ──────────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("revealed");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

function observeReveal(selector) {
  // Mark body so CSS knows JS is running — enables the fade-in animation
  document.body.classList.add("reveal-ready");
  document.querySelectorAll(selector).forEach((el) => revealObserver.observe(el));
}

/* ── Waitlist form ───────────────────────────────────────────── */
const waitlistForm = document.getElementById("waitlist-form");
if (waitlistForm) {
  waitlistForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input   = waitlistForm.querySelector(".waitlist-input");
    const confirm = document.getElementById("waitlist-confirm");
    // Store locally — swap for Formspree / Mailchimp / ConvertKit endpoint in production
    const emails = JSON.parse(localStorage.getItem("sixtrsh-waitlist") || "[]");
    if (!emails.includes(input.value)) emails.push(input.value);
    localStorage.setItem("sixtrsh-waitlist", JSON.stringify(emails));
    confirm.textContent = "You're on the list. We'll be in touch.";
    input.value = "";
    input.disabled = true;
    waitlistForm.querySelector("button").disabled = true;
  });
}

/* ── Contact form ───────────────────────────────────────────── */
document.getElementById("contact-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("submit-btn");
  btn.textContent = "Sending…";
  btn.disabled = true;

  try {
    const res = await fetch("https://formspree.io/f/xdaqbvzb", {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(e.target),
    });
    if (res.ok) {
      btn.textContent = "Sent ✓";
      e.target.reset();
      setTimeout(() => { btn.textContent = "Send Message"; btn.disabled = false; }, 4000);
    } else {
      btn.textContent = "Error — try again";
      btn.disabled = false;
    }
  } catch {
    btn.textContent = "Error — try again";
    btn.disabled = false;
  }
});

/* ── Estimate builder ───────────────────────────────────────── */
function initEstimate() {
  const ratesEl   = document.getElementById("estimate-rates");
  const form      = document.getElementById("estimate-form");
  if (!ratesEl || !form) return;

  const linesEl   = document.getElementById("estimate-lines");
  const totalEl   = document.getElementById("estimate-total");
  const depositEl = document.getElementById("estimate-deposit");
  const submitBtn = document.getElementById("estimate-submit");

  const money = (n) => "$" + n.toLocaleString("en-US");
  const quantities = new Map(); // item -> qty
  const steppers = [];          // { item, minus, plus, output }

  function priceLabel(item) {
    if (item.price) return (item.tag === "from" ? "from " : item.tag === "+" ? "+" : "") + money(item.price);
    return item.tag || "";
  }

  function setQty(item, qty) {
    const max = item.unique ? 1 : 20;
    quantities.set(item, Math.max(0, Math.min(max, qty)));
    render();
  }

  function buildRates() {
    (RATES_DATA.groups || []).forEach((group) => {
      const wrap = document.createElement("div");
      wrap.className = "estimate-group";

      const title = document.createElement("h3");
      title.className = "estimate-group-title";
      title.textContent = group.group;
      wrap.appendChild(title);

      group.items.forEach((item) => {
        const row = document.createElement("div");
        row.className = "estimate-item";

        const info = document.createElement("div");
        const name = document.createElement("div");
        name.className = "estimate-item-name";
        name.textContent = item.label;
        const price = document.createElement("div");
        price.className = "estimate-item-price";
        price.textContent = priceLabel(item);
        info.append(name, price);

        const stepper = document.createElement("div");
        stepper.className = "stepper";
        const minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "−";
        minus.setAttribute("aria-label", `Remove one ${item.label}`);
        const output = document.createElement("output");
        const plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.setAttribute("aria-label", `Add ${item.label}`);

        minus.addEventListener("click", () => setQty(item, (quantities.get(item) || 0) - 1));
        plus.addEventListener("click",  () => setQty(item, (quantities.get(item) || 0) + 1));

        stepper.append(minus, output, plus);
        row.append(info, stepper);
        wrap.appendChild(row);
        steppers.push({ item, minus, plus, output });
      });

      ratesEl.appendChild(wrap);
    });
  }

  function selected() {
    return [...quantities].filter(([, qty]) => qty > 0);
  }

  function total() {
    return selected().reduce((sum, [item, qty]) => sum + item.price * qty, 0);
  }

  function summaryText() {
    const lines = selected().map(([item, qty]) =>
      `${item.label}${qty > 1 ? ` x${qty}` : ""}: ${item.price ? money(item.price * qty) : item.tag}`);
    return `${lines.join("\n")}\nEstimated total: ${money(total())}`;
  }

  function render() {
    steppers.forEach(({ item, minus, plus, output }) => {
      const qty = quantities.get(item) || 0;
      output.textContent = qty;
      minus.disabled = qty === 0;
      plus.disabled = qty >= (item.unique ? 1 : 20);
    });

    linesEl.replaceChildren();
    const picked = selected();
    if (!picked.length) {
      const li = document.createElement("li");
      li.className = "est-empty";
      li.textContent = "Nothing selected yet.";
      linesEl.appendChild(li);
    }
    picked.forEach(([item, qty]) => {
      const li = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = item.label + (qty > 1 ? ` ×${qty}` : "");
      const amt = document.createElement("span");
      amt.className = "est-amt";
      amt.textContent = item.price ? money(item.price * qty) : item.tag;
      li.append(label, amt);
      linesEl.appendChild(li);
    });

    const sum = total();
    totalEl.textContent = money(sum);
    const pct = RATES_DATA.deposit_pct || 50;
    depositEl.textContent = sum
      ? `${pct}% deposit (${money(Math.round(sum * pct) / 100)}) secures the date.`
      : "";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!selected().length) {
      submitBtn.textContent = "Pick at least one service";
      setTimeout(() => { submitBtn.textContent = "Send estimate request"; }, 3000);
      return;
    }

    submitBtn.textContent = "Sending…";
    submitBtn.disabled = true;

    const data = new FormData(form);
    data.append("subject", "Estimate request");
    data.append("estimate", summaryText());
    data.append("estimated_total", money(total()));

    try {
      const res = await fetch("https://formspree.io/f/xdaqbvzb", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: data,
      });
      if (!res.ok) throw new Error("request failed");
      submitBtn.textContent = "Sent ✓ — I'll be in touch";
      form.reset();
      quantities.clear();
      render();
      setTimeout(() => { submitBtn.textContent = "Send estimate request"; submitBtn.disabled = false; }, 4000);
    } catch {
      submitBtn.textContent = "Error — try again";
      submitBtn.disabled = false;
    }
  });

  buildRates();
  render();
}

/* ── Lazy-load fade-in ──────────────────────────────────────── */
function initImageFade() {
  document.querySelectorAll("img.photo-img, img.video-thumb, img.product-img").forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("loaded");
    } else {
      img.addEventListener("load", () => img.classList.add("loaded"));
    }
  });
}

/* ── View toggle (scroll ↔ grid) ────────────────────────────── */
(function initViewToggle() {
  const grid      = document.getElementById("photo-grid");
  const btnScroll = document.getElementById("btn-scroll");
  const btnGrid   = document.getElementById("btn-grid");
  if (!grid || !btnScroll || !btnGrid) return;

  if (localStorage.getItem("sixtrsh-view") === "grid") {
    grid.classList.add("is-grid");
    btnGrid.classList.add("is-active");
    btnScroll.classList.remove("is-active");
  }

  btnScroll.addEventListener("click", () => {
    grid.classList.remove("is-grid");
    btnScroll.classList.add("is-active");
    btnGrid.classList.remove("is-active");
    localStorage.setItem("sixtrsh-view", "scroll");
  });

  btnGrid.addEventListener("click", () => {
    grid.classList.add("is-grid");
    btnGrid.classList.add("is-active");
    btnScroll.classList.remove("is-active");
    localStorage.setItem("sixtrsh-view", "grid");
  });
})();

/* ── Init ───────────────────────────────────────────────────── */
(async function init() {
  await Promise.all([loadPhotos(), loadSettings(), loadServices(), loadRates()]);
  applySettings();
  buildPhotoGrid();
  buildServices();
  // buildVideoGrid(); — re-enable when video library is ready
  buildProductGrid();
  initEstimate();
  initImageFade();

  // Observe reveal elements after DOM is built
  observeReveal(".photo-item, .video-card, .capability-card, .about-container, .contact-left, .contact-form");
})();
