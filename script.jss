/* script.js
   Vanilla JS
   - Smooth scroll for internal anchors
   - Form validation with inline alert
   - Lightbox/modal for gallery images (focus-managed)
   - Hero background rotator with pause on hover
   - Card expansion toggle (inline)
   - Clean, commented, modern-browser compatible
*/

/* ---------- CONFIG (troque caminhos e tempos aqui) ---------- */
// HERO BACKGROUND: caminhos das 3 imagens que serão rotacionadas.
// Troque pelos seus arquivos: ex: "img/hero1.jpg", "img/hero2.jpg", "img/hero3.jpg"
const HERO_IMAGES = [
  "img/hair-hero-1.jpg",
  "img/hair-hero-2.jpg",
  "img/hair-hero-3.jpg"
];
// Tempo de troca em ms (ex: 5000 = 5s)
const HERO_ROTATE_INTERVAL = 6000;

/* ---------- UTILIDADES ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ---------- DOMContentLoaded ---------- */
document.addEventListener("DOMContentLoaded", () => {
  enableSmoothScroll();
  setupFormValidation();
  setupGalleryLightbox();
  setupHeroRotator();
  setupCardToggles();
});

/* -------------------- 1 Smooth scroll for anchors -------------------- */
function enableSmoothScroll() {
  // Select all internal anchors that point to IDs on the page
  const internalLinks = $$('a[href^="#"]');
  internalLinks.forEach(link => {
    link.addEventListener("click", (ev) => {
      const href = link.getAttribute("href");
      // If it's just "#" or empty, don't handle
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (target) {
        ev.preventDefault();
        // close any open mobile navs if present (not implemented here)
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        // update history (optional)
        history.pushState(null, "", href);
      }
    });
  });
}

/* -------------------- 2 Form validation and feedback -------------------- */
function setupFormValidation() {
  const form = document.getElementById("contactForm");
  const alertBox = document.getElementById("formAlert");

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();

    // simple validation
    const nome = form.nome.value.trim();
    const email = form.email.value.trim();
    const mensagem = form.mensagem.value.trim();

    // basic email regex (simple)
    const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!nome || !email || !mensagem) {
      showFormAlert("Por favor, preencha todos os campos.", "error");
      return;
    }
    if (!reEmail.test(email)) {
      showFormAlert("Por favor, informe um e-mail válido.", "error");
      return;
    }

    // success feedback (we do not send to backend in this demo)
    showFormAlert("Mensagem enviada com sucesso (demo). Obrigado!", "success");
    form.reset();
  });

  function showFormAlert(message, type = "info") {
    alertBox.hidden = false;
    alertBox.textContent = message;
    if (type === "error") {
      alertBox.style.background = "linear-gradient(90deg, #c15b4a, #b66a3a)";
    } else {
      alertBox.style.background = "linear-gradient(90deg, rgba(182,106,58,0.95), rgba(200,162,74,0.95))";
    }
    // remove after 6s
    clearTimeout(showFormAlert._t);
    showFormAlert._t = setTimeout(() => {
      alertBox.hidden = true;
    }, 6000);
  }
}

/* -------------------- 3 Lightbox / modal for gallery -------------------- */
function setupGalleryLightbox() {
  const galleryImgs = $$(".gallery-item img");
  let activeModal = null;
  let lastFocused = null;

  galleryImgs.forEach(img => {
    img.addEventListener("click", () => {
      const src = img.getAttribute("data-full") || img.src; // prefer "data-full"
      const alt = img.alt || "";
      openImageModal(src, alt);
    });
  });

  function openImageModal(src, altText) {
    // save last focused element for return
    lastFocused = document.activeElement;

    // backdrop
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    // modal
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.setAttribute("tabindex", "-1");

    // close button
    const closeBtn = document.createElement("button");
    closeBtn.className = "modal-close";
    closeBtn.textContent = "Fechar";
    closeBtn.setAttribute("aria-label", "Fechar imagem");

    // image
    const image = document.createElement("img");
    image.src = src;
    image.alt = altText;

    // append
    modal.appendChild(closeBtn);
    modal.appendChild(image);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    // store ref
    activeModal = { backdrop, modal, closeBtn };

    // focus management: focus close button
    closeBtn.focus();

    // event listeners
    function onKeyDown(e) {
      if (e.key === "Escape") {
        closeModal();
      } else if (e.key === "Tab") {
        // basic focus trap
        const focusable = [closeBtn];
        const idx = focusable.indexOf(document.activeElement);
        if (e.shiftKey && idx === 0) {
          e.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!e.shiftKey && idx === focusable.length - 1) {
          e.preventDefault();
          focusable[0].focus();
        }
      }
    }
    function onBackdropClick(e) {
      if (!modal.contains(e.target)) closeModal();
    }

    closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", onKeyDown);
    backdrop.addEventListener("click", onBackdropClick);

    function closeModal() {
      if (!activeModal) return;
      // cleanup
      backdrop.removeEventListener("click", onBackdropClick);
      document.removeEventListener("keydown", onKeyDown);
      document.body.removeChild(backdrop);
      activeModal = null;
      // return focus
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }
  }
}

/* -------------------- 4 Hero background rotator -------------------- */
function setupHeroRotator() {
  const hero = document.getElementById("hero");
  if (!hero) return;

  // Preload images to avoid flicker
  const imgs = HERO_IMAGES.slice();
  imgs.forEach(src => { const im = new Image(); im.src = src; });

  let index = 0;
  // Apply initial background
  applyHeroBackground(imgs[index]);

  // rotation timer
  let timer = setInterval(() => {
    index = (index + 1) % imgs.length;
    applyHeroBackground(imgs[index]);
  }, HERO_ROTATE_INTERVAL);

  // Pause on hover
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", () => {
    clearInterval(timer);
    timer = setInterval(() => {
      index = (index + 1) % imgs.length;
      applyHeroBackground(imgs[index]);
    }, HERO_ROTATE_INTERVAL);
  });

  function applyHeroBackground(src) {
    // We use inline style for background image to allow smooth transitions in CSS
    hero.style.backgroundImage = `linear-gradient(180deg, rgba(8,4,3,0.18), rgba(8,4,3,0.42)), url('${src}')`;
  }
  // Note: Para trocar as imagens do rotador, edite HERO_IMAGES no topo do arquivo.
  // Para ajustar o intervalo, altere HERO_ROTATE_INTERVAL (ms).
}

/* -------------------- 5 Card toggle (expand/collapse descrição) -------------------- */
function setupCardToggles() {
  const toggles = $$(".toggle-more");
  toggles.forEach(btn => {
    btn.addEventListener("click", (ev) => {
      const card = btn.closest(".period-card") || btn.closest(".card");
      if (!card) return;
      const more = card.querySelector(".more");
      const expanded = btn.getAttribute("aria-expanded") === "true";
      if (more) {
        if (expanded) {
          // collapse
          more.classList.remove("open");
          more.setAttribute("aria-hidden", "true");
          btn.setAttribute("aria-expanded", "false");
          btn.textContent = "+ Ver mais";
        } else {
          // expand
          more.classList.add("open");
          more.setAttribute("aria-hidden", "false");
          btn.setAttribute("aria-expanded", "true");
          btn.textContent = "− Fechar";
          // optionally scroll into view for small screens
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  });
}

/* -------------------- End of script.js -------------------- */
