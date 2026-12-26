(function () {
  "use strict";

  const liveStatus = document.getElementById("live-status");
  const announce = (msg) => {
    if (!liveStatus) return;
    liveStatus.textContent = "";
    window.setTimeout(() => {
      liveStatus.textContent = msg;
    }, 30);
  };

  /* ---------------- THEME TOGGLE ---------------- */
  const root = document.documentElement;
  const themeBtn = document.querySelector(".theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const isLight = theme === "light";
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      themeBtn.setAttribute("aria-pressed", String(!isLight));
    }
    if (themeMeta) {
      themeMeta.content = isLight ? "#FAFAF7" : "#0F1115";
    }
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

  themeBtn?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("saish-theme", next);
    } catch {}
    announce(next === "dark" ? "Dark theme enabled" : "Light theme enabled");
  });

  /* ---------------- HERO STAGE TABS ---------------- */
  const stageTabs = [...document.querySelectorAll(".stage-tab")];
  const stagePanels = [...document.querySelectorAll(".stage-panel")];
  const heroCaption = document.getElementById("hero-caption");

  function activateTab(tab) {
    stageTabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    const targetId = tab.getAttribute("aria-controls");
    stagePanels.forEach((panel) => {
      const match = panel.id === targetId;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });
    if (heroCaption && tab.dataset.caption) {
      heroCaption.textContent = tab.dataset.caption;
    }
  }

  stageTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = stageTabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + stageTabs.length) % stageTabs.length];
      activateTab(next);
      next.focus();
    });
  });

  /* ---------------- ROLE LENS FILTER ---------------- */
  const lensPills = [...document.querySelectorAll(".lens-pill")];
  const projectCards = [...document.querySelectorAll(".project-card[data-lenses]")];

  lensPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const lens = pill.dataset.lens || "all";
      lensPills.forEach((btn) => {
        const active = btn === pill;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      let matchCount = 0;
      projectCards.forEach((card) => {
        if (lens === "all") {
          card.classList.remove("is-dimmed", "is-highlighted");
          matchCount++;
          return;
        }
        const lenses = (card.dataset.lenses || "").split(/\s+/);
        const isMatch = lenses.includes(lens);
        card.classList.toggle("is-highlighted", isMatch);
        card.classList.toggle("is-dimmed", !isMatch);
        if (isMatch) matchCount++;
      });

      announce(
        lens === "all"
          ? "Showing all selected projects"
          : `Highlighting ${matchCount} matching project${matchCount === 1 ? "" : "s"}`
      );
    });
  });

  /* ---------------- COPY BUTTONS ---------------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied";
        announce("Copied to clipboard");
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        announce("Copy unavailable in this browser");
      }
    });
  });

  /* ---------------- LIGHTBOX GALLERY ---------------- */
  const gallery = document.getElementById("gallery-dialog");
  const slides = [
    { image: "bojh-home.jpg", title: "Home & map", description: "Map-first home screen for choosing a pickup or destination." },
    { image: "bojh-booking.jpg", title: "Booking & fare estimate", description: "Route preview, estimated distance, journey time, and upfront fare." },
    { image: "bojh-vehicles.jpg", title: "Choose a vehicle", description: "Compare transport types for the delivery." },
    { image: "bojh-tracking.jpg", title: "Driver matching", description: "Booking progress and driver search status." },
    { image: "bojh-welcome.jpg", title: "Welcome screen", description: "Introduction to the Bojh customer experience." },
    { image: "bojh-track-onboarding.jpg", title: "Tracking onboarding", description: "Introduction to real-time delivery tracking." },
    { image: "bojh-pickup.jpg", title: "Pickup & drop-off locations", description: "Original booking screen with saved locations and map-based route selection." },
    { image: "bojh-survey-language.jpg", title: "Preferred app language", description: "Original survey: 9 of 11 respondents selected both Nepali and English.", type: "Research survey" },
    { image: "bojh-survey-trust.jpg", title: "Biggest concern with porter services", description: "Original survey: 6 of 12 respondents selected safety and trust.", type: "Research survey" },
    { image: "bojh-screens-recreated.jpg", title: "Bojh prototype · high-resolution reconstruction", description: "AI-assisted visual reconstruction based on three original prototype screenshots. Map imagery and small visual details are illustrative.", type: "Recreated prototype visual" },
    { image: "csd-product.webp", title: "Connect Smart Drive · Chauffeur app", description: "Official public app-guide image showing driver profile, vehicle registration, and document upload.", type: "Official client product imagery" },
    { image: "slyyk-vehicle.webp", title: "SLYYK · Vehicle selection", description: "Official App Store product preview.", type: "Official client product imagery" },
    { image: "slyyk-fare.webp", title: "SLYYK · Fare preferences", description: "Official App Store product preview.", type: "Official client product imagery" },
    { image: "amheer-vehicle.webp", title: "Amheer · Premium vehicle selection", description: "Official App Store product preview.", type: "Official client product imagery" },
    { image: "amheer-map.webp", title: "Amheer · Booking and flight information", description: "Official App Store product preview.", type: "Official client product imagery" }
  ];

  const dotsContainer = document.getElementById("gallery-dots");
  const titleEl = document.getElementById("gallery-title");
  const typeEl = document.getElementById("gallery-type");
  const imgEl = document.getElementById("gallery-image");
  const descEl = document.getElementById("gallery-description");
  const posEl = document.getElementById("gallery-position");

  let activeSlides = [0, 1, 2, 3, 4, 5, 6, 9];
  let current = 0;
  let lastFocus = null;
  let touchStartX = 0;

  function groupForSlide(idx) {
    if (idx === 7 || idx === 8) return [7, 8];
    if (idx >= 10) return [10, 11, 12, 13, 14];
    return [0, 1, 2, 3, 4, 5, 6, 9];
  }

  function renderDots() {
    if (!dotsContainer) return;
    dotsContainer.replaceChildren();
    activeSlides.forEach((slideIdx, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", slides[slideIdx].title);
      btn.addEventListener("click", () => showSlide(i));
      dotsContainer.append(btn);
    });
  }

  function showSlide(pos) {
    current = (pos + activeSlides.length) % activeSlides.length;
    const slide = slides[activeSlides[current]];
    const type = slide.type || "Bojh prototype";
    if (titleEl) titleEl.textContent = slide.title;
    if (typeEl) typeEl.textContent = type;
    if (imgEl) {
      imgEl.src = "assets/" + slide.image;
      imgEl.alt = `${type}: ${slide.title}`;
    }
    if (descEl) descEl.textContent = slide.description;
    if (posEl) posEl.textContent = `${current + 1} / ${activeSlides.length}`;
    if (dotsContainer) {
      [...dotsContainer.children].forEach((dot, i) => {
        dot.setAttribute("aria-current", String(i === current));
      });
    }
  }

  if (gallery) {
    document.querySelectorAll("[data-slide]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        lastFocus = trigger;
        const idx = Number(trigger.dataset.slide);
        activeSlides = groupForSlide(idx);
        renderDots();
        showSlide(Math.max(0, activeSlides.indexOf(idx)));
        gallery.showModal();
        document.body.style.overflow = "hidden";
      });
    });

    gallery.querySelector(".prev")?.addEventListener("click", () => showSlide(current - 1));
    gallery.querySelector(".next")?.addEventListener("click", () => showSlide(current + 1));
    gallery.querySelector(".close-btn")?.addEventListener("click", () => gallery.close());

    gallery.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showSlide(current - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showSlide(current + 1);
      }
    });

    gallery.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0]?.clientX || 0;
    }, { passive: true });

    gallery.addEventListener("touchend", (e) => {
      const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
      if (Math.abs(dx) > 48) {
        showSlide(dx > 0 ? current - 1 : current + 1);
      }
    }, { passive: true });

    gallery.addEventListener("click", (e) => {
      if (e.target === gallery) {
        const rect = gallery.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        ) {
          gallery.close();
        }
      }
    });

    gallery.addEventListener("close", () => {
      document.body.style.overflow = "";
      lastFocus?.focus();
    });
  }

  /* ---------------- SCROLL REVEAL & ACTIVE NAV ---------------- */
  if ("IntersectionObserver" in window) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealEls = [...document.querySelectorAll("[data-reveal]")];

    if (!reduceMotion.matches) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06 }
      );

      revealEls.forEach((el) => {
        el.classList.add("reveal-ready");
        revealObs.observe(el);
      });

      reduceMotion.addEventListener?.("change", (e) => {
        if (e.matches) revealEls.forEach((el) => el.classList.add("is-visible"));
      });
    }

    const navLinks = [...document.querySelectorAll(".site-nav a")];
    const sections = [...document.querySelectorAll("main > section[id]")];
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((link) => {
            if (link.getAttribute("href") === id) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-22% 0px -60% 0px" }
    );
    sections.forEach((s) => navObs.observe(s));

    window.addEventListener("scroll", () => {
      if (window.scrollY < 160) {
        navLinks.forEach((link) => link.removeAttribute("aria-current"));
      }
    }, { passive: true });
  }
})();
