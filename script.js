(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      toggle.textContent = open ? "\u00D7" : "\u2630";
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "\u2630";
    }));
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Small reveal effect; content remains visible if JavaScript is unavailable.
  const revealTargets = document.querySelectorAll(".department-card,.highlight,.catalogue-item");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach(el => el.classList.add("reveal-ready"));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => observer.observe(el));
  }
  // Accessible image lightbox.
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox"; lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true"); lightbox.setAttribute("aria-label", "Product image preview");
  lightbox.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close image preview">&times;</button><img alt="Enlarged illustrative product reference">';
  document.body.appendChild(lightbox);
  const closeLightbox = () => { lightbox.classList.remove("open"); document.body.style.overflow = ""; };
  lightbox.querySelector("button").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeLightbox(); });
  document.querySelectorAll("[data-lightbox]").forEach(button => button.addEventListener("click", () => {
    lightbox.querySelector("img").src = button.dataset.lightbox;
    lightbox.classList.add("open"); document.body.style.overflow = "hidden";
    lightbox.querySelector("button").focus();
  }));

  // V3 smart catalogue: sorting, live result count, empty state and detail modal.
  const detailModal = document.createElement("div");
  detailModal.className = "detail-modal";
  detailModal.setAttribute("role", "dialog");
  detailModal.setAttribute("aria-modal", "true");
  detailModal.setAttribute("aria-label", "Product details");
  detailModal.innerHTML = '<div class="detail-panel"><button class="detail-close" type="button" aria-label="Close details">&times;</button><img alt="Illustrative product reference"><div class="detail-copy"><small></small><h2></h2><p></p><a class="btn btn-gold" target="_blank" rel="noopener">Enquire on WhatsApp &rarr;</a></div></div>';
  document.body.appendChild(detailModal);
  const closeDetails = () => detailModal.classList.remove("open");
  detailModal.querySelector(".detail-close").addEventListener("click", closeDetails);
  detailModal.addEventListener("click", e => { if (e.target === detailModal) closeDetails(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDetails(); });

  document.querySelectorAll(".product-showcase").forEach(gallery => {
    const grid = gallery.querySelector(".product-grid");
    const count = gallery.querySelector(".gallery-count");
    const sort = gallery.querySelector("[data-gallery-sort]");
    if (!grid) return;
    const cards = [...grid.querySelectorAll(".product-card")];
    const empty = document.createElement("div");
    empty.className = "gallery-empty"; empty.hidden = true;
    empty.textContent = "No matching items found. Try another search or category.";
    grid.appendChild(empty);
    cards.forEach(card => {
      const copy = card.querySelector(".product-card-copy");
      const title = card.querySelector("h3")?.textContent.trim() || "Product";
      const desc = card.querySelector("p")?.textContent.trim() || "Ask our team for details and current availability.";
      const img = card.querySelector("img")?.src || "";
      const category = card.querySelector(".product-kicker")?.textContent.trim() || "COLLECTION";
      const enquiry = card.querySelector(".product-card-copy>a")?.href || "https://wa.me/919414548423";
      const actions = document.createElement("div"); actions.className = "product-actions";
      const enquire = copy.querySelector("a"); if (enquire) actions.appendChild(enquire);
      const detail = document.createElement("button"); detail.type = "button"; detail.className = "product-detail-btn"; detail.textContent = "Details";
      detail.addEventListener("click", () => {
        detailModal.querySelector("img").src = img;
        detailModal.querySelector("img").alt = "Illustrative reference: " + title;
        detailModal.querySelector("small").textContent = category;
        detailModal.querySelector("h2").textContent = title;
        detailModal.querySelector("p").textContent = desc + " Images are illustrative references. Please confirm exact specifications and availability with the shop.";
        detailModal.querySelector("a").href = enquiry;
        detailModal.classList.add("open"); detailModal.querySelector(".detail-close").focus();
      });
      actions.appendChild(detail); copy.appendChild(actions);
    });
    const updateCount = () => {
      const visible = cards.filter(c => !c.hidden).length;
      if (count) count.textContent = `Showing ${visible} of ${cards.length} items`;
      empty.hidden = visible !== 0;
    };
    const originalUpdate = () => {
      const q = (gallery.querySelector("[data-gallery-search]")?.value || "").trim().toLowerCase();
      const active = gallery.querySelector("[data-filter].active")?.dataset.filter || "all";
      cards.forEach(card => {
        const categoryMatch = active === "all" || card.dataset.category === active;
        const textMatch = !q || (card.dataset.name + " " + card.textContent).toLowerCase().includes(q);
        card.hidden = !(categoryMatch && textMatch);
      });
      updateCount();
    };
    sort?.addEventListener("change", () => {
      const mode = sort.value;
      const ordered = [...cards].sort((a,b) => {
        const A = a.querySelector("h3")?.textContent.trim().toLowerCase() || "";
        const B = b.querySelector("h3")?.textContent.trim().toLowerCase() || "";
        return mode === "az" ? A.localeCompare(B) : mode === "za" ? B.localeCompare(A) : cards.indexOf(a)-cards.indexOf(b);
      });
      ordered.forEach(card => grid.insertBefore(card, empty));
      originalUpdate();
    });
    gallery.querySelectorAll("[data-filter]").forEach(b => b.addEventListener("click", originalUpdate));
    gallery.querySelector("[data-gallery-search]")?.addEventListener("input", originalUpdate);
    originalUpdate();
  });


  // V4: interactive custom stamp brief builder (client-side only; sends only after user submits).
  const designerForm = document.getElementById("stampDesignerForm");
  if (designerForm) {
    const textInput = document.getElementById("stampText");
    const shapeInput = document.getElementById("stampShape");
    const preview = document.getElementById("stampPreview");
    const previewText = document.getElementById("stampPreviewText");
    const cleanPreview = value => value.trim().replace(/\s+/g, " ").slice(0, 60);
    const updateStampPreview = () => {
      previewText.textContent = cleanPreview(textInput.value) || "YOUR STAMP TEXT";
      preview.classList.remove("rectangle", "round", "square");
      preview.classList.add(shapeInput.value);
    };
    textInput.addEventListener("input", updateStampPreview);
    shapeInput.addEventListener("change", updateStampPreview);
    designerForm.addEventListener("submit", event => {
      event.preventDefault();
      const stampText = cleanPreview(textInput.value);
      const qty = Number(document.getElementById("stampQty").value);
      if (!stampText || !Number.isInteger(qty) || qty < 1 || qty > 500) {
        document.getElementById("designerStatus").textContent = "Please enter stamp text and a quantity between 1 and 500.";
        return;
      }
      const details = [
        "Hello Hardik Rubber Stamp, I want a custom stamp quotation.",
        "Text: " + stampText,
        "Shape: " + shapeInput.value,
        "Type: " + document.getElementById("stampType").value,
        "Approx. size: " + document.getElementById("stampSize").value,
        "Quantity: " + qty,
        "Additional details: " + (document.getElementById("stampNotes").value.trim() || "Not specified"),
        "Please confirm design feasibility, final size and price."
      ].join("\n");
      window.open("https://wa.me/919414548423?text=" + encodeURIComponent(details), "_blank", "noopener");
      document.getElementById("designerStatus").textContent = "Your WhatsApp enquiry is ready. Review and send it in WhatsApp.";
    });
  }
})();
