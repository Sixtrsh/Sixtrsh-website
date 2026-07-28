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

/* ── Build Photo Grid ───────────────────────────────────────── */
function buildPhotoGrid() {
  const grid = document.getElementById("photo-grid");
  const dots = document.getElementById("photo-carousel-dots");

  PHOTOS.forEach((photo, index) => {
    const item = document.createElement("div");
    item.className = "photo-item" + (photo.span ? ` span-${photo.span}` : "");
    item.innerHTML = `
      <div class="photo-inner">
        <img
          src="${photo.src}"
          alt="${photo.alt}"
          loading="lazy"
          class="photo-img"
          onerror="this.closest('.photo-inner').classList.add('img-error')"
        />
        <div class="photo-overlay"></div>
      </div>`;
    item.style.cursor = "none";
    item.addEventListener("click", () => openPhotoLightbox(index));
    grid.appendChild(item);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "photo-carousel-dot" + (index === 0 ? " active" : "");
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Photo ${index + 1} of ${PHOTOS.length}`);
    dot.setAttribute("aria-selected", index === 0 ? "true" : "false");
    dot.dataset.index = index;
    dots.appendChild(dot);
  });
}

/* ── Photo Carousel (mobile) ────────────────────────────────── */
function initPhotoCarousel() {
  const mq = window.matchMedia("(max-width: 768px)");
  const gallery = document.getElementById("photo-gallery");
  const viewport = gallery.querySelector(".photo-carousel-viewport");
  const track = document.getElementById("photo-grid");
  const dotEls = gallery.querySelectorAll(".photo-carousel-dot");
  const slides = track.querySelectorAll(".photo-item");

  if (!slides.length) return;

  let current = 0;
  let startX = 0;
  let dragX = 0;
  let isDragging = false;
  let slideWidth = 0;

  function measure() {
    slideWidth = viewport.offsetWidth;
  }

  function goTo(index, animate = true) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    track.classList.toggle("is-dragging", !animate);
    track.style.transform = `translate3d(${-current * slideWidth}px, 0, 0)`;

    dotEls.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function onTouchStart(e) {
    if (!mq.matches) return;
    isDragging = true;
    startX = e.touches[0].clientX;
    dragX = 0;
    measure();
    track.classList.add("is-dragging");
  }

  function onTouchMove(e) {
    if (!isDragging) return;
    dragX = e.touches[0].clientX - startX;
    track.style.transform = `translate3d(${-current * slideWidth + dragX}px, 0, 0)`;
  }

  function onTouchEnd() {
    if (!isDragging) return;
    isDragging = false;
    const threshold = slideWidth * 0.18;

    if (dragX < -threshold) goTo(current + 1);
    else if (dragX > threshold) goTo(current - 1);
    else goTo(current);
  }

  function onResize() {
    measure();
    if (mq.matches) goTo(current, false);
    else {
      track.classList.remove("is-dragging");
      track.style.transform = "";
    }
  }

  dotEls.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (!mq.matches) return;
      goTo(Number(dot.dataset.index));
    });
  });

  viewport.addEventListener("touchstart", onTouchStart, { passive: true });
  viewport.addEventListener("touchmove", onTouchMove, { passive: true });
  viewport.addEventListener("touchend", onTouchEnd);
  viewport.addEventListener("touchcancel", onTouchEnd);

  mq.addEventListener("change", onResize);
  window.addEventListener("resize", onResize);

  if (slides.length <= 1) {
    gallery.querySelector(".photo-carousel-dots").hidden = true;
  }

  measure();
  if (mq.matches) goTo(0, false);
  else {
    track.classList.remove("is-dragging");
    track.style.transform = "";
  }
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

/* ── Work Tab Toggle — re-enable when video library is ready ── */
// document.querySelectorAll(".toggle-btn").forEach((btn) => { ... });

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
  lightboxEmbed.innerHTML = `<img src="${photo.src}" alt="${photo.alt || ''}" />`;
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

/* ── Contact form ───────────────────────────────────────────── */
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

/* ── Init ───────────────────────────────────────────────────── */
buildPhotoGrid();
// buildVideoGrid(); — re-enable when video library is ready
buildProductGrid();
initImageFade();
initPhotoCarousel();

// Observe reveal elements after DOM is built
observeReveal(".photo-item, .video-card, .capability-card, .about-container, .contact-left, .contact-form");
