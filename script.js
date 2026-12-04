/* ==========================================================================
   LE CABESTAN — Interactions
   ========================================================================== */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  /* ------------------------------------------------------------------
     1. Intro cinématique
     ------------------------------------------------------------------ */
  const intro = document.getElementById("intro");
  const boat = document.getElementById("introBoat");
  const boatInner = boat ? boat.querySelector(".intro-boat-inner") : null;
  const caption = document.getElementById("introCaption");
  const brandMark = document.getElementById("brandMark");
  const skipBtn = document.getElementById("skipIntro");

  let introFinished = false;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function revealSite(instant) {
    if (introFinished) return;
    introFinished = true;

    body.classList.add("site-ready");
    try {
      sessionStorage.setItem("cabestan-intro", "1");
    } catch (err) {
      /* stockage indisponible : l'intro se rejouera, sans gravité */
    }

    if (!intro) return;

    if (instant || prefersReducedMotion) {
      intro.remove();
      return;
    }

    if (boat) {
      boat.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 450,
        easing: "ease",
        fill: "forwards"
      });
    }

    const fade = intro.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 800,
      easing: "ease",
      fill: "forwards"
    });
    fade.finished.then(() => intro.remove()).catch(() => intro.remove());
  }

  async function playIntro() {
    if (!intro || !boat || !boatInner) {
      revealSite(true);
      return;
    }

    if (prefersReducedMotion) {
      revealSite(true);
      return;
    }

    try {
      // 1 — Apparition du navire
      boat.animate(
        [
          { opacity: 0, transform: "translate(-50%, -45%)" },
          { opacity: 1, transform: "translate(-50%, -50%)" }
        ],
        { duration: 1200, easing: "ease-out", fill: "forwards" }
      );

      if (caption) {
        caption.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 1000,
          delay: 700,
          easing: "ease",
          fill: "forwards"
        });
      }

      await wait(1250);
      if (introFinished) return;

      // 2 — Navigation vers la droite
      boat.animate([{ left: "47%" }, { left: "53%" }], {
        duration: 2300,
        easing: "ease-in-out",
        fill: "forwards"
      });

      await wait(2350);
      if (introFinished) return;

      // 3 — Le navire rejoint l'emplacement du logo
      const from = boatInner.getBoundingClientRect();
      const to = brandMark
        ? brandMark.getBoundingClientRect()
        : { left: 24, top: 16, width: 54, height: 54 };
      const scale = to.width / from.width;
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);

      if (caption) {
        caption.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 500,
          easing: "ease",
          fill: "forwards"
        });
      }

      boatInner.animate(
        [
          { transform: "translate(0, 0) scale(1)" },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }
        ],
        { duration: 1500, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "forwards" }
      );

      await wait(1550);
      if (introFinished) return;

      // 4 — Fondu : le navire devient le logo du site
      revealSite(false);
    } catch (err) {
      revealSite(true);
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener("click", () => revealSite(true));
  }

  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem("cabestan-intro") === "1";
  } catch (err) {
    alreadySeen = false;
  }

  // Aperçu direct : ajouter ?intro=0 à l'URL pour ne pas jouer l'introduction
  try {
    if (new URLSearchParams(window.location.search).get("intro") === "0") {
      alreadySeen = true;
    }
  } catch (err) {
    /* URLSearchParams non disponible */
  }

  if (!intro || alreadySeen) {
    revealSite(true);
  } else {
    playIntro();
    // Filet de sécurité si une animation reste bloquée
    setTimeout(() => revealSite(false), 9000);
  }

  /* ------------------------------------------------------------------
     2. En-tête au défilement
     ------------------------------------------------------------------ */
  const header = document.getElementById("siteHeader");
  const toTop = document.getElementById("toTop");

  let lastScroll = -1;
  function onScroll() {
    const y = window.scrollY;
    if (y === lastScroll) return;
    lastScroll = y;

    if (header) header.classList.toggle("is-scrolled", y > 40);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------
     3. Navigation mobile
     ------------------------------------------------------------------ */
  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");

  function closeNav() {
    body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Ouvrir le menu");
    }
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) closeNav();
    });
  }

  /* ------------------------------------------------------------------
     4. Apparition au défilement
     ------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     5. Lien de navigation actif
     ------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = ["home", "univers", "menu", "restaurant", "reservation"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveLink(id) {
    navLinks.forEach((link) => {
      const target = link.getAttribute("href");
      link.classList.toggle("is-active", target === `#${id}`);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------
     6. La carte — carnet de voyage horizontal
     ------------------------------------------------------------------ */
  const menuSection = document.getElementById("menu");
  const menuTrack = document.getElementById("menuTrack");
  const menuDots = document.getElementById("menuDots");
  const menuCounter = document.getElementById("menuCounter");
  const menuPrev = document.getElementById("menuPrev");
  const menuNext = document.getElementById("menuNext");
  const menuDesktop = window.matchMedia("(min-width: 961px)");

  let menuSpreads = [];
  let menuIndex = 0;
  let menuFrame = null;
  let menuResizeTimer = null;

  function menuHorizontal() {
    return !!menuSection && !!menuTrack && menuDesktop.matches && !prefersReducedMotion;
  }

  function menuMaxScroll() {
    return Math.max(0, menuTrack.scrollWidth - menuTrack.clientWidth);
  }

  function updateMenuHud() {
    if (menuDots) {
      Array.from(menuDots.children).forEach((dot, i) => {
        const active = i === menuIndex;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    if (menuCounter) {
      menuCounter.textContent = `${String(menuIndex + 1).padStart(2, "0")} / ${String(
        menuSpreads.length
      ).padStart(2, "0")}`;
    }

    if (menuPrev) menuPrev.disabled = menuIndex <= 0;
    if (menuNext) menuNext.disabled = menuIndex >= menuSpreads.length - 1;
  }

  function updateMenu() {
    if (!menuHorizontal()) return;

    const distance = menuSection.offsetHeight - window.innerHeight;
    const rect = menuSection.getBoundingClientRect();
    const progress = distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;

    menuTrack.style.transform = `translate3d(${-progress * menuMaxScroll()}px, 0, 0)`;

    const index = Math.round(progress * (menuSpreads.length - 1));
    if (index !== menuIndex) {
      menuIndex = index;
      updateMenuHud();
    }
  }

  function goToSpread(index) {
    if (!menuHorizontal() || !menuSpreads.length) return;

    const clamped = Math.max(0, Math.min(menuSpreads.length - 1, index));
    const distance = menuSection.offsetHeight - window.innerHeight;
    const target =
      menuSection.offsetTop + (clamped / (menuSpreads.length - 1)) * distance;

    window.scrollTo({
      top: target,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
  }

  function buildMenuDots() {
    if (!menuDots) return;
    menuDots.innerHTML = "";

    menuSpreads.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "menu-dot";
      dot.setAttribute("aria-label", `Page ${i + 1} sur ${menuSpreads.length}`);
      dot.addEventListener("click", () => goToSpread(i));
      menuDots.appendChild(dot);
    });
  }

  function setupMenu() {
    if (!menuSection || !menuTrack) return;

    menuSpreads = Array.from(menuTrack.querySelectorAll(".spread"));

    if (menuHorizontal()) {
      menuSection.classList.add("menu-horizontal");
      menuSection.style.setProperty("--menu-spreads", menuSpreads.length);

      if (menuDots && menuDots.children.length !== menuSpreads.length) buildMenuDots();

      menuIndex = -1;
      updateMenu();
      updateMenuHud();
    } else {
      menuSection.classList.remove("menu-horizontal");
      menuSection.style.removeProperty("--menu-spreads");
      menuTrack.style.transform = "";
      menuIndex = 0;
    }
  }

  if (menuSection && menuTrack) {
    setupMenu();

    window.addEventListener(
      "scroll",
      () => {
        if (!menuHorizontal() || menuFrame) return;
        menuFrame = window.requestAnimationFrame(() => {
          updateMenu();
          menuFrame = null;
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      window.clearTimeout(menuResizeTimer);
      menuResizeTimer = window.setTimeout(setupMenu, 150);
    });

    if (menuPrev) menuPrev.addEventListener("click", () => goToSpread(menuIndex - 1));
    if (menuNext) menuNext.addEventListener("click", () => goToSpread(menuIndex + 1));

    document.addEventListener("keydown", (event) => {
      if (!menuHorizontal()) return;

      const rect = menuSection.getBoundingClientRect();
      const pinned = rect.top <= 0 && rect.bottom >= window.innerHeight;
      if (!pinned) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToSpread(menuIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToSpread(menuIndex - 1);
      }
    });

    if (typeof menuDesktop.addEventListener === "function") {
      menuDesktop.addEventListener("change", setupMenu);
    }
  }

  /* ------------------------------------------------------------------
     7. Formulaire de réservation
     ------------------------------------------------------------------ */
  const form = document.getElementById("reservationForm");
  const success = document.getElementById("reservationSuccess");
  const successText = document.getElementById("successText");
  const formError = document.getElementById("formError");
  const newReservationBtn = document.getElementById("newReservation");
  const dateInput = document.getElementById("date");
  const timeInput = document.getElementById("heure");
  const peopleInput = document.getElementById("personnes");

  if (dateInput) {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    dateInput.min = today;
  }

  function isServiceTime(value) {
    if (!value) return false;
    const [h, m] = value.split(":").map(Number);
    const minutes = h * 60 + m;
    const lunch = minutes >= 12 * 60 && minutes <= 14 * 60 + 30;
    const dinner = minutes >= 19 * 60 && minutes <= 22 * 60 + 30;
    return lunch || dinner;
  }

  function formatDate(value) {
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    const formatted = date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  if (form && success) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.textContent : "";

    const showSuccess = (firstName, people, dateLabel, time) => {
      if (successText) {
        successText.textContent = `Merci ${firstName}. Votre demande pour ${people} ${
          Number(people) > 1 ? "personnes" : "personne"
        } le ${dateLabel} à ${time} a bien été envoyée. Nous revenons vers vous rapidement pour la confirmer.`;
      }

      form.hidden = true;
      success.hidden = false;
      success.setAttribute("tabindex", "-1");
      success.focus();
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (formError) formError.hidden = true;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (!isServiceTime(timeInput.value)) {
        if (formError) {
          formError.textContent =
            "Nous servons de 12h à 14h30 et de 19h à 22h30. Merci de choisir un horaire dans ces créneaux.";
          formError.hidden = false;
        }
        timeInput.focus();
        return;
      }

      const data = new FormData(form);
      const firstName = String(data.get("nom") || "").trim().split(" ")[0];
      const people = data.get("personnes");
      const dateLabel = formatDate(String(data.get("date")));
      const time = String(data.get("heure")).replace(":", "h");

      const isLocal =
        window.location.protocol === "file:" ||
        /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Envoi en cours…";
      }

      try {
        // Envoi vers Netlify Forms (fonctionne aussi sur un domaine personnalisé)
        const response = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(data).toString()
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        showSuccess(firstName, people, dateLabel, time);
      } catch (err) {
        if (isLocal) {
          // Aperçu local : Netlify Forms n'est pas disponible, on simule la confirmation
          showSuccess(firstName, people, dateLabel, time);
        } else if (formError) {
          formError.textContent =
            "L'envoi n'a pas abouti. Merci de réessayer ou de nous appeler au +596 596 00 00 00.";
          formError.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        }
      }
    });
  }

  if (newReservationBtn && form && success) {
    newReservationBtn.addEventListener("click", () => {
      form.reset();
      if (peopleInput) peopleInput.value = "2";
      if (formError) formError.hidden = true;
      success.hidden = true;
      form.hidden = false;
      const firstField = document.getElementById("nom");
      if (firstField) firstField.focus();
    });
  }

  /* ------------------------------------------------------------------
     8. Parallaxe légère du héros
     ------------------------------------------------------------------ */
  const heroBg = document.querySelector(".hero-bg");
  if (heroBg && !prefersReducedMotion && window.matchMedia("(min-width: 721px)").matches) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight * 1.2) {
            heroBg.style.transform = `translateY(${y * 0.18}px) scale(1.04)`;
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
     9. Divers
     ------------------------------------------------------------------ */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
