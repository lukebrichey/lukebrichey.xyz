(function () {
  const items = document.querySelectorAll(".thumb-item[data-thumb]");
  if (!items.length) return;

  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  const preview = document.createElement("div");
  preview.id = "thumb-preview";
  preview.setAttribute("aria-hidden", "true");
  const previewImg = document.createElement("img");
  previewImg.alt = "";
  preview.appendChild(previewImg);
  document.body.appendChild(preview);

  let activeItem = null;
  let openInlineItem = null;
  let lastPointerType = "mouse";

  function positionAtPoint(x, y) {
    const pad = 12;
    const offset = 18;
    const rect = preview.getBoundingClientRect();
    const w = rect.width || 128;
    const h = rect.height || 160;

    let left = x + offset;
    if (left + w + pad > window.innerWidth) {
      left = x - w - offset;
    }
    left = Math.max(pad, Math.min(left, window.innerWidth - w - pad));

    let top = y - h / 2;
    top = Math.max(pad, Math.min(top, window.innerHeight - h - pad));

    preview.style.left = `${left}px`;
    preview.style.top = `${top}px`;
  }

  function positionNearElement(el) {
    const r = el.getBoundingClientRect();
    positionAtPoint(r.right, r.top + r.height / 2);
  }

  function showPreview(item, event) {
    const src = item.dataset.thumb;
    if (!src) return;
    activeItem = item;
    if (previewImg.getAttribute("src") !== src) {
      previewImg.src = src;
    }
    previewImg.alt = item.dataset.alt || "";
    preview.classList.add("visible");

    if (event && typeof event.clientX === "number") {
      positionAtPoint(event.clientX, event.clientY);
    } else {
      positionNearElement(item.querySelector(".thumb-trigger") || item);
    }
  }

  function hidePreview() {
    activeItem = null;
    preview.classList.remove("visible");
  }

  window.addEventListener("scroll", hidePreview, { passive: true });

  previewImg.addEventListener("load", () => {
    if (activeItem && preview.classList.contains("visible")) {
      const rect = preview.getBoundingClientRect();
      const pad = 12;
      const clampedLeft = Math.max(pad, Math.min(rect.left, window.innerWidth - rect.width - pad));
      const clampedTop = Math.max(pad, Math.min(rect.top, window.innerHeight - rect.height - pad));
      preview.style.left = `${clampedLeft}px`;
      preview.style.top = `${clampedTop}px`;
    }
  });

  function closeInline(item) {
    if (!item) return;
    const box = item.querySelector(".inline-thumb");
    if (box) box.remove();
    const btn = item.querySelector(".thumb-toggle");
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "preview";
    }
    if (openInlineItem === item) openInlineItem = null;
  }

  function toggleInline(item) {
    if (openInlineItem === item) {
      closeInline(item);
      return;
    }
    if (openInlineItem) {
      closeInline(openInlineItem);
    }
    const box = document.createElement("div");
    box.className = "inline-thumb";
    const img = document.createElement("img");
    img.src = item.dataset.thumb;
    img.alt = item.dataset.alt || "";
    img.loading = "lazy";
    box.appendChild(img);
    item.appendChild(box);

    const btn = item.querySelector(".thumb-toggle");
    if (btn) {
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "hide";
    }
    openInlineItem = item;
  }

  items.forEach((item) => {
    const trigger = item.querySelector(".thumb-trigger");
    if (!trigger) return;

    const isLink = trigger.tagName === "A";

    trigger.addEventListener("pointerdown", (e) => {
      lastPointerType = e.pointerType || "mouse";
    });

    trigger.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || !hoverQuery.matches) return;
      showPreview(item, e);
    });

    trigger.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !hoverQuery.matches || activeItem !== item) return;
      positionAtPoint(e.clientX, e.clientY);
    });

    trigger.addEventListener("pointerleave", () => {
      if (activeItem === item) hidePreview();
    });

    trigger.addEventListener("focus", () => {
      if (!hoverQuery.matches) return;
      showPreview(item);
    });

    trigger.addEventListener("blur", () => {
      if (activeItem === item) hidePreview();
    });

    if (isLink) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "thumb-toggle";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", `Preview ${item.dataset.alt || "thumbnail"}`);
      btn.textContent = "preview";
      btn.addEventListener("click", () => toggleInline(item));
      item.appendChild(btn);
    } else {
      trigger.addEventListener("click", () => {
        if (hoverQuery.matches && lastPointerType === "mouse") return;
        toggleInline(item);
      });
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleInline(item);
        }
      });
    }
  });
})();
