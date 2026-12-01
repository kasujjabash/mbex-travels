/* ==========================================================================
   Mbeks Travels gallery: highlights carousel, theme filters + lightbox
   Loaded on gallery.html only.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.querySelector("[data-gallery]");
  const dialog = document.querySelector("[data-lightbox]");
  if (!root || !dialog) return;

  const filters = Array.from(root.querySelectorAll("[data-filter]"));
  const items = Array.from(root.querySelectorAll(".photo-grid__item"));
  const status = root.querySelector("[data-gallery-status]");

  const lightboxImg = dialog.querySelector(".lightbox__img");
  const lightboxCount = dialog.querySelector("[data-lightbox-count]");
  const lightboxTag = dialog.querySelector("[data-lightbox-tag]");
  const lightboxText = dialog.querySelector("[data-lightbox-text]");
  let list = items; // the photos the lightbox steps through
  let current = 0;
  let opener = null;

  /* ---------------- Filters ---------------- */
  function applyFilter(theme) {
    filters.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.filter === theme)));
    items.forEach((item) => {
      item.hidden = theme !== "all" && item.dataset.theme !== theme;
      // Replay the fade-in on the photos that stay
      item.classList.remove("is-in");
      if (!item.hidden) {
        void item.offsetWidth;
        item.classList.add("is-in");
      }
    });
    const visible = items.filter((item) => !item.hidden);
    if (status) status.textContent = `Showing ${visible.length} photos`;
  }

  filters.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
  });

  /* ---------------- Lightbox ---------------- */
  const pad = (n) => String(n).padStart(2, "0");

  function show(index) {
    current = (index + list.length) % list.length;
    const item = list[current];
    const img = item.querySelector("img");
    // Show the largest file in the srcset (full quality in the viewer)
    lightboxImg.src = img.srcset ? img.srcset.split(",").pop().trim().split(" ")[0] : img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxText.textContent = img.alt;
    lightboxTag.textContent = item.querySelector(".photo-grid__tag").textContent;
    lightboxCount.textContent = `${pad(current + 1)} / ${pad(list.length)}`;
  }

  function open(group, item, button) {
    list = group;
    opener = button;
    show(group.indexOf(item));
    dialog.showModal();
  }

  items.forEach((item) => {
    item.querySelector("button").addEventListener("click", (event) => {
      open(items.filter((i) => !i.hidden), item, event.currentTarget);
    });
  });

  dialog.querySelector("[data-lightbox-close]").addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-lightbox-prev]").addEventListener("click", () => show(current - 1));
  dialog.querySelector("[data-lightbox-next]").addEventListener("click", () => show(current + 1));

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });

  // Swipe left / right on touch screens
  let touchX = null;
  dialog.addEventListener("touchstart", (event) => {
    touchX = event.touches[0].clientX;
  }, { passive: true });
  dialog.addEventListener("touchend", (event) => {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  // Click on the dark background (not the photo or buttons) closes it
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    if (opener) opener.focus();
  });

  /* ---------------- Highlights carousel ---------------- */
  const highlights = document.querySelector("[data-highlights]");
  if (!highlights) return;

  const track = highlights.querySelector("[data-highlights-track]");
  const bar = highlights.querySelector("[data-highlights-bar]");
  const prev = highlights.querySelector("[data-highlights-prev]");
  const next = highlights.querySelector("[data-highlights-next]");
  const cards = Array.from(track.querySelectorAll(".highlight"));

  function step(direction) {
    const card = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
    track.scrollBy({ left: direction * card, behavior: "smooth" });
  }

  function update() {
    const max = track.scrollWidth - track.clientWidth;
    const progress = max > 0 ? track.scrollLeft / max : 1;
    bar.style.width = `${Math.max(12, progress * 100)}%`;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }

  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();

  cards.forEach((card) => {
    card.querySelector("button").addEventListener("click", (event) => {
      open(cards, card, event.currentTarget);
    });
  });
})();
