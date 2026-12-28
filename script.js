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

  /* ---------------- 30-SECOND SWIPEABLE PROFILE REEL ---------------- */
  const reelShell = document.querySelector(".reel-shell");
  const reelViewport = document.getElementById("reel-viewport");
  const reelTrack = document.getElementById("reel-track");
  const reelSegs = [...document.querySelectorAll(".reel-seg")];
  const reelPrev = document.getElementById("reel-prev");
  const reelNext = document.getElementById("reel-next");
  const reelCounter = document.getElementById("reel-counter");
  const reelPlayBtn = document.getElementById("reel-play-btn");
  const reelPlayLabel = document.getElementById("reel-play-label");

  if (reelTrack && reelSegs.length) {
    const totalCards = reelSegs.length;
    let reelIdx = 0;
    let isPlaying = false;
    let reelTimer = null;
    let dragStartX = 0;
    let isDragging = false;

    const restartFillAnimation = () => {
      if (!isPlaying) return;
      reelShell?.classList.remove("is-playing");
      void reelShell?.offsetWidth;
      reelShell?.classList.add("is-playing");
    };

    const goToCard = (nextIdx, keepPlaying = isPlaying) => {
      reelIdx = (nextIdx + totalCards) % totalCards;
      reelTrack.style.transform = `translate3d(-${reelIdx * 100}%, 0, 0)`;
      if (reelCounter) reelCounter.textContent = `${reelIdx + 1} / ${totalCards}`;
      reelSegs.forEach((seg, i) => {
        seg.classList.toggle("is-active", i === reelIdx);
        seg.classList.toggle("is-done", i < reelIdx);
        seg.setAttribute("aria-selected", String(i === reelIdx));
      });
      if (keepPlaying) {
        restartFillAnimation();
        window.clearTimeout(reelTimer);
        reelTimer = window.setTimeout(() => goToCard(reelIdx + 1, true), 6000);
      }
    };

    const setPlaying = (active) => {
      isPlaying = active;
      window.clearTimeout(reelTimer);
      reelPlayBtn?.setAttribute("aria-pressed", String(active));
      if (reelPlayLabel) reelPlayLabel.textContent = active ? "Pause tour" : "Play 30s tour";
      if (active) {
        restartFillAnimation();
        reelTimer = window.setTimeout(() => goToCard(reelIdx + 1, true), 6000);
        announce("Playing 30-second profile tour");
      } else {
        reelShell?.classList.remove("is-playing");
      }
    };

    reelPrev?.addEventListener("click", () => {
      setPlaying(false);
      goToCard(reelIdx - 1, false);
    });
    reelNext?.addEventListener("click", () => {
      setPlaying(false);
      goToCard(reelIdx + 1, false);
    });
    reelSegs.forEach((seg) => {
      seg.addEventListener("click", () => {
        setPlaying(false);
        goToCard(Number(seg.dataset.reelIdx), false);
      });
    });
    reelPlayBtn?.addEventListener("click", () => setPlaying(!isPlaying));

    reelViewport?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPlaying(false);
        goToCard(reelIdx - 1, false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setPlaying(false);
        goToCard(reelIdx + 1, false);
      }
    });

    reelViewport?.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      isDragging = true;
      dragStartX = e.clientX;
    });
    reelViewport?.addEventListener("pointerup", (e) => {
      if (!isDragging) return;
      isDragging = false;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 44) {
        setPlaying(false);
        goToCard(dx > 0 ? reelIdx - 1 : reelIdx + 1, false);
      }
    });
    reelViewport?.addEventListener("pointercancel", () => {
      isDragging = false;
    });

    goToCard(0, false);
  }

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

  /* ---------------- BOJH CHAT BUBBLE -> BOOKING CARD ---------------- */
  const bojhBubbles = [
    {
      msg: "“Thimi Chowk samma 3 carton lagidinu.”",
      vehicle: "Mini Van · 2T",
      fare: "NPR 950",
      drop: "Thimi Chowk",
      items: "3 cartons",
      ne: "नेपाली अपडेट: तपाईंको चालक बाटोमा हुनुहुन्छ।"
    },
    {
      msg: "“Kalanki bata Patan 12 bora cement pathaunu parne.”",
      vehicle: "Pickup Truck · 4T",
      fare: "NPR 1,650",
      drop: "Patan (from Kalanki)",
      items: "12 sacks cement",
      ne: "नेपाली अपडेट: कलंकीबाट पाटनको लागि चालक तोकियो।"
    },
    {
      msg: "“Koteshwor hardware pasal ma 5 bundle pipe puryaunu.”",
      vehicle: "Flatbed Mini-Truck · 6T",
      fare: "NPR 2,100",
      drop: "Koteshwor Hardware",
      items: "5 bundles pipe",
      ne: "नेपाली अपडेट: मिनी-ट्रक कोटेश्वरतर्फ आउँदैछ।"
    }
  ];

  const bubbleBtns = [...document.querySelectorAll("[data-bojh-bubble]")];
  const bubbleMsg = document.getElementById("bojh-bubble-msg");
  const cardVehicle = document.getElementById("bojh-card-vehicle");
  const cardFare = document.getElementById("bojh-card-fare");
  const cardDrop = document.getElementById("bojh-card-drop");
  const cardItems = document.getElementById("bojh-card-items");
  const cardNe = document.getElementById("bojh-card-ne");

  bubbleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = bojhBubbles[Number(btn.dataset.bojhBubble)];
      if (!item) return;
      bubbleBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (bubbleMsg) bubbleMsg.textContent = item.msg;
      if (cardVehicle) cardVehicle.textContent = item.vehicle;
      if (cardFare) cardFare.textContent = item.fare;
      if (cardDrop) cardDrop.textContent = item.drop;
      if (cardItems) cardItems.textContent = item.items;
      if (cardNe) cardNe.textContent = item.ne;
    });
  });

  /* ---------------- PHOENIX LIVE 3-NODE RECOVERY LOOP ---------------- */
  const phoenixBox = document.getElementById("phoenix-live-box");
  const phoenixCaption = document.getElementById("phoenix-live-caption");
  const phoenixReplayBtn = document.getElementById("phoenix-replay-btn");
  const phoenixStepEls = [
    document.getElementById("phoenix-step-0"),
    document.getElementById("phoenix-step-1"),
    document.getElementById("phoenix-step-2")
  ];

  if (phoenixBox) {
    const phases = [
      { key: "healthy", caption: "All nodes healthy · serving checkout", step: -1, ms: 2400 },
      { key: "failed", caption: "payment-1 failed · heartbeat lost (503)", step: 0, ms: 2200 },
      { key: "rerouting", caption: "Circuit open · traffic rerouted to payment-2", step: 1, ms: 2400 },
      { key: "recovered", caption: "payment-1 restarted · back to green", step: 2, ms: 2400 }
    ];
    let phaseIdx = 0;
    let loopTimer = null;

    const renderPhase = (idx) => {
      const p = phases[idx];
      phoenixBox.dataset.phase = p.key;
      if (phoenixCaption) phoenixCaption.textContent = p.caption;
      phoenixStepEls.forEach((el, i) => {
        el?.classList.toggle("is-active-step", i === p.step);
      });
    };

    const scheduleNext = () => {
      window.clearTimeout(loopTimer);
      loopTimer = window.setTimeout(() => {
        phaseIdx = (phaseIdx + 1) % phases.length;
        renderPhase(phaseIdx);
        scheduleNext();
      }, phases[phaseIdx].ms);
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderPhase(0);
    if (!reduceMotion) scheduleNext();

    phoenixReplayBtn?.addEventListener("click", () => {
      phaseIdx = 1;
      renderPhase(phaseIdx);
      scheduleNext();
      announce("Replaying Phoenix failover sequence");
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
