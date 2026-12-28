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
      themeMeta.content = isLight ? "#F2EFE7" : "#0D1B2A";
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

  /* ---------------- READING PROGRESS BAR ---------------- */
  const progressBar = document.getElementById("progress-bar");
  const updateProgress = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    progressBar.style.width = pct.toFixed(1) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  /* ---------------- HERO CLIENT APP SWITCHER ---------------- */
  const clientApps = {
    csd: {
      front: "assets/csd-profile.jpg",
      back: "assets/csd-vehicles.jpg",
      alt: "Connect Smart Drive chauffeur app showing driver profile, earnings, and vehicle management",
      title: "Connect Smart Drive",
      sub: "CoreDreams client app · Australia, France & UK",
      slide: "3"
    },
    slyyk: {
      front: "assets/slyyk-vehicle.webp",
      back: "assets/slyyk-fare.webp",
      alt: "SLYYK ride booking app showing vehicle categories and fare options",
      title: "SLYYK",
      sub: "CoreDreams client app · Australia",
      slide: "4"
    },
    amheer: {
      front: "assets/amheer-vehicle.webp",
      back: "assets/amheer-map.webp",
      alt: "Amheer chauffeur app showing luxury vehicle selection and map booking",
      title: "Amheer",
      sub: "CoreDreams client app · France & UK",
      slide: "6"
    }
  };

  const appChips = [...document.querySelectorAll(".app-chip[data-app]")];
  const frontImg = document.getElementById("hero-phone-front-img");
  const backImg = document.getElementById("hero-phone-back-img");
  const phoneTrigger = document.getElementById("hero-phone-trigger");
  const appTitle = document.getElementById("hero-app-title");
  const appSub = document.getElementById("hero-app-sub");

  appChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const app = clientApps[chip.dataset.app];
      if (!app) return;

      appChips.forEach((btn) => {
        const active = btn === chip;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (frontImg) {
        frontImg.src = app.front;
        frontImg.alt = app.alt;
      }
      if (backImg) backImg.src = app.back;
      if (phoneTrigger) {
        phoneTrigger.dataset.slide = app.slide;
        phoneTrigger.setAttribute("aria-label", `Enlarge ${app.title} screens`);
      }
      if (appTitle) appTitle.textContent = app.title;
      if (appSub) appSub.textContent = app.sub;
      announce(`Previewing ${app.title}`);
    });
  });

  /* ---------------- BOJH SCREEN SWITCHER ---------------- */
  const bojhViews = {
    live: {
      src: "assets/bojh-live-ai.jpg",
      alt: "Bojh live map tracking with Nepali notification and delivery request parser",
      slide: "0"
    },
    booking: {
      src: "assets/bojh-preview.webp",
      alt: "Bojh vehicle selection, fare estimate, and driver matching screens",
      slide: "1"
    }
  };

  const bojhChips = [...document.querySelectorAll("[data-bojh-view]")];
  const bojhImg = document.getElementById("bojh-preview-img");
  const bojhTrigger = document.getElementById("bojh-preview-trigger");

  bojhChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const view = bojhViews[chip.dataset.bojhView];
      if (!view) return;
      bojhChips.forEach((btn) => {
        const active = btn === chip;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      if (bojhImg) {
        bojhImg.src = view.src;
        bojhImg.alt = view.alt;
      }
      if (bojhTrigger) bojhTrigger.dataset.slide = view.slide;
    });
  });

  /* ---------------- PHOENIX "BREAK MY SERVICE" DEMO ---------------- */
  const phoenixStates = {
    healthy: {
      pill: "Healthy · 38 ms",
      pillClass: "is-healthy",
      steps: [
        { cls: "is-lit", title: "Heartbeat OK", detail: "Active probe 200 OK (38 ms)" },
        { cls: "", title: "Nominal", detail: "No intervention needed" },
        { cls: "", title: "Serve traffic", detail: "Checkout routing normally" }
      ],
      log: "[policy] payment-1 healthy — heartbeats nominal; circuit breaker CLOSED."
    },
    slow: {
      pill: "Latency spike · 1,420 ms",
      pillClass: "is-warn",
      steps: [
        { cls: "is-warn", title: "Slow probe", detail: "Response 1,420 ms (heartbeat alive)" },
        { cls: "is-warn", title: "Transient delay", detail: "Classified as slowdown, not crash" },
        { cls: "is-lit", title: "Hold restart", detail: "Apply backoff; keep instance warm" }
      ],
      log: "[policy] payment-1 slow (1,420 ms) — restart SUPPRESSED to avoid thrashing; monitoring with exponential backoff."
    },
    crash: {
      pill: "Outage detected · 503",
      pillClass: "is-error",
      steps: [
        { cls: "is-alert", title: "3 missed beats", detail: "Health probe failed (HTTP 503)" },
        { cls: "is-alert", title: "Confirmed crash", detail: "Hard failure threshold reached" },
        { cls: "is-lit", title: "Isolate & reroute", detail: "Breaker OPEN; traffic shifted to payment-2" }
      ],
      log: "[policy] payment-1 unreachable — circuit breaker OPENED, restart scheduled, checkout traffic rerouted to payment-2."
    }
  };

  const phoenixBtns = [...document.querySelectorAll("[data-phoenix-mode]")];
  const phoenixPill = document.getElementById("phoenix-status-pill");
  const phoenixLog = document.querySelector("#phoenix-log code");
  const pipeNodes = [
    { el: document.getElementById("pipe-detect"), title: document.getElementById("pipe-detect-title"), detail: document.getElementById("pipe-detect-detail") },
    { el: document.getElementById("pipe-classify"), title: document.getElementById("pipe-classify-title"), detail: document.getElementById("pipe-classify-detail") },
    { el: document.getElementById("pipe-recover"), title: document.getElementById("pipe-recover-title"), detail: document.getElementById("pipe-recover-detail") }
  ];
  let phoenixTimers = [];

  function runPhoenixSim(mode) {
    const cfg = phoenixStates[mode];
    if (!cfg) return;
    phoenixTimers.forEach((t) => window.clearTimeout(t));
    phoenixTimers = [];

    phoenixBtns.forEach((btn) => {
      const active = btn.dataset.phoenixMode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (phoenixPill) {
      phoenixPill.textContent = cfg.pill;
      phoenixPill.className = "sim-status-pill " + cfg.pillClass;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pipeNodes.forEach((node) => {
      node.el?.classList.remove("is-lit", "is-warn", "is-alert");
    });

    cfg.steps.forEach((step, idx) => {
      const delay = reduceMotion || mode === "healthy" ? 0 : idx * 240;
      const timer = window.setTimeout(() => {
        if (nodeHas(pipeNodes[idx])) {
          if (step.cls) pipeNodes[idx].el.classList.add(step.cls);
          pipeNodes[idx].title.textContent = step.title;
          pipeNodes[idx].detail.textContent = step.detail;
        }
        if (idx === cfg.steps.length - 1 && phoenixLog) {
          phoenixLog.textContent = cfg.log;
        }
      }, delay);
      phoenixTimers.push(timer);
    });
    announce(`Phoenix simulation set to ${mode}`);
  }

  function nodeHas(node) {
    return Boolean(node && node.el && node.title && node.detail);
  }

  phoenixBtns.forEach((btn) => {
    btn.addEventListener("click", () => runPhoenixSim(btn.dataset.phoenixMode));
  });

  /* ---------------- BOJH "TEXT YOUR DELIVERY" DEMO ---------------- */
  const bojhSamples = [
    {
      json: { drop_off: "Thimi Chowk", items: "3 cartons", vehicle_tier: "Mini Van (2T)", est_fare_npr: 950 },
      en: "Your mini van is confirmed for Thimi Chowk (3 cartons).",
      ne: "थिमि चोकको लागि तपाईंको मिनी भ्यान (३ कार्टन) पुष्टि भयो।"
    },
    {
      json: { pickup: "Kalanki", drop_off: "Patan", items: "12 sacks cement", vehicle_tier: "Pickup Truck (4T)", est_fare_npr: 1650 },
      en: "Driver assigned from Kalanki to Patan for 12 sacks of cement.",
      ne: "कलंकीबाट पाटनसम्म १२ बोरा सिमेन्टको लागि चालक तोकियो।"
    },
    {
      json: { drop_off: "Koteshwor Hardware Shop", items: "5 bundles pipe", vehicle_tier: "Flatbed Mini-Truck (6T)", est_fare_npr: 2100 },
      en: "Your flatbed mini-truck is on the way to Koteshwor Hardware.",
      ne: "तपाईंको मिनी-ट्रक कोटेश्वर हार्डवेयर पसलतर्फ आउँदैछ।"
    }
  ];

  const bojhPromptBtns = [...document.querySelectorAll("[data-bojh-sample]")];
  const bojhJsonOut = document.getElementById("bojh-json-out");
  const bojhEnOut = document.getElementById("bojh-en-out");
  const bojhNeOut = document.getElementById("bojh-ne-out");

  bojhPromptBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const sample = bojhSamples[Number(btn.dataset.bojhSample)];
      if (!sample) return;
      bojhPromptBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (bojhJsonOut) bojhJsonOut.textContent = JSON.stringify(sample.json, null, 2);
      if (bojhEnOut) bojhEnOut.textContent = sample.en;
      if (bojhNeOut) bojhNeOut.textContent = sample.ne;
      announce("Updated Bojh delivery parser example");
    });
  });

  /* ---------------- 30-SECOND BRIEF DIALOG ---------------- */
  const briefDialog = document.getElementById("brief-dialog");
  const openBriefBtn = document.getElementById("open-brief-btn");
  const closeBriefBtn = document.getElementById("close-brief-btn");

  if (briefDialog && openBriefBtn) {
    openBriefBtn.addEventListener("click", () => {
      briefDialog.showModal();
      document.body.style.overflow = "hidden";
    });
    closeBriefBtn?.addEventListener("click", () => briefDialog.close());
    briefDialog.addEventListener("click", (e) => {
      if (e.target === briefDialog) {
        const rect = briefDialog.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
          briefDialog.close();
        }
      }
    });
    briefDialog.addEventListener("close", () => {
      document.body.style.overflow = "";
      openBriefBtn.focus();
    });
  }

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
    { image: "bojh-live-ai.jpg", title: "Bojh · Live tracking & Nepali AI", description: "Kathmandu map-pin route tracking, Nepali driver updates, and Romanized Nepali booking parser.", type: "Bojh prototype" },
    { image: "bojh-preview.webp", title: "Bojh · Booking, fares & driver matching", description: "Vehicle tiers (2T–8T), distance-based NPR fare estimate, and live driver search.", type: "Bojh prototype" },
    { image: "banana-quiz-preview.jpg", title: "Banana Quiz · Web application", description: "Classic, Journey, Daily Banana, and Battle modes backed by Spring Boot and PostgreSQL.", type: "Banana Quiz" },
    { image: "csd-product.webp", title: "Connect Smart Drive · Chauffeur app", description: "Official public app-guide image showing driver profile, vehicle list, and document upload.", type: "Official client product imagery" },
    { image: "slyyk-vehicle.webp", title: "SLYYK · Vehicle selection", description: "Official App Store product preview.", type: "Official client product imagery" },
    { image: "slyyk-fare.webp", title: "SLYYK · Fare preferences", description: "Official App Store product preview.", type: "Official client product imagery" },
    { image: "amheer-vehicle.webp", title: "Amheer · Vehicle selection", description: "Official App Store product preview.", type: "Official client product imagery" },
    { image: "amheer-map.webp", title: "Amheer · Booking map", description: "Official App Store product preview.", type: "Official client product imagery" }
  ];

  const dotsContainer = document.getElementById("gallery-dots");
  const titleEl = document.getElementById("gallery-title");
  const typeEl = document.getElementById("gallery-type");
  const imgEl = document.getElementById("gallery-image");
  const descEl = document.getElementById("gallery-description");
  const posEl = document.getElementById("gallery-position");

  let activeSlides = [0, 1];
  let current = 0;
  let lastFocus = null;
  let touchStartX = 0;

  function groupForSlide(idx) {
    if (idx === 0 || idx === 1) return [0, 1];
    if (idx === 2) return [2];
    return [3, 4, 5, 6, 7];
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
    const type = slide.type || "Gallery";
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
        { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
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
