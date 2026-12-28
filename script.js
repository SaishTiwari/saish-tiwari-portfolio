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

  /* ---------------- 30-SECOND INTERACTIVE PROFILE DECK ---------------- */
  const reelShell = document.querySelector(".reel-shell");
  const reelViewport = document.getElementById("reel-viewport");
  const reelDeck = document.getElementById("reel-deck");
  const reelCards = [...document.querySelectorAll(".reel-card")];
  const reelSegs = [...document.querySelectorAll(".reel-seg")];
  const reelJumpTabs = [...document.querySelectorAll("[data-reel-jump]")];
  const reelPrev = document.getElementById("reel-prev");
  const reelNext = document.getElementById("reel-next");
  const reelPeekNext = document.getElementById("reel-peek-next");
  const reelPeekTitle = document.getElementById("reel-peek-title");
  const reelCounter = document.getElementById("reel-counter");
  const reelPlayBtn = document.getElementById("reel-play-btn");
  const reelPlayLabel = document.getElementById("reel-play-label");

  if (reelDeck && reelCards.length) {
    const peekNames = ["Client Apps", "Break Phoenix", "Try Bojh AI", "Proof & Certs", "Role Fit"];
    const totalCards = reelCards.length;
    let reelIdx = 0;
    let isPlaying = false;
    let reelTimer = null;
    let dragStartX = 0;
    let dragDeltaX = 0;
    let isDragging = false;

    const restartFillAnimation = () => {
      if (!isPlaying) return;
      reelShell?.classList.remove("is-playing");
      void reelShell?.offsetWidth;
      reelShell?.classList.add("is-playing");
    };

    const goToCard = (nextIdx, keepPlaying = isPlaying) => {
      reelIdx = (nextIdx + totalCards) % totalCards;
      reelCards.forEach((card, i) => {
        card.classList.toggle("is-current", i === reelIdx);
        card.style.transform = "";
      });
      if (reelCounter) reelCounter.textContent = `${reelIdx + 1} / ${totalCards}`;
      if (reelPeekTitle) reelPeekTitle.textContent = peekNames[(reelIdx + 1) % totalCards];
      reelSegs.forEach((seg, i) => {
        seg.classList.toggle("is-active", i === reelIdx);
        seg.classList.toggle("is-done", i < reelIdx);
        seg.setAttribute("aria-selected", String(i === reelIdx));
      });
      reelJumpTabs.forEach((tab, i) => {
        tab.classList.toggle("is-active", i === reelIdx);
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
      if (reelPlayLabel) reelPlayLabel.textContent = active ? "Pause tour" : "Auto-play (30s)";
      if (active) {
        restartFillAnimation();
        reelTimer = window.setTimeout(() => goToCard(reelIdx + 1, true), 6000);
        announce("Playing 30-second profile tour");
      } else {
        reelShell?.classList.remove("is-playing");
      }
    };

    reelPrev?.addEventListener("click", () => { setPlaying(false); goToCard(reelIdx - 1, false); });
    reelNext?.addEventListener("click", () => { setPlaying(false); goToCard(reelIdx + 1, false); });
    reelPeekNext?.addEventListener("click", () => { setPlaying(false); goToCard(reelIdx + 1, false); });
    reelSegs.forEach((seg) => seg.addEventListener("click", () => { setPlaying(false); goToCard(Number(seg.dataset.reelIdx), false); }));
    reelJumpTabs.forEach((tab) => tab.addEventListener("click", () => { setPlaying(false); goToCard(Number(tab.dataset.reelJump), false); }));
    reelPlayBtn?.addEventListener("click", () => setPlaying(!isPlaying));

    reelViewport?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); setPlaying(false); goToCard(reelIdx - 1, false); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setPlaying(false); goToCard(reelIdx + 1, false); }
    });

    /* Tactile drag-follow + tilt physics */
    reelDeck.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragDeltaX = 0;
    });
    reelDeck.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      dragDeltaX = e.clientX - dragStartX;
      const activeCard = reelCards[reelIdx];
      if (activeCard) {
        const clamped = Math.max(-140, Math.min(140, dragDeltaX));
        activeCard.style.transform = `translateX(${clamped * 0.65}px) rotate(${clamped * 0.02}deg)`;
      }
    });
    const finishDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      const activeCard = reelCards[reelIdx];
      if (activeCard) activeCard.style.transform = "";
      if (Math.abs(dragDeltaX) > 48) {
        setPlaying(false);
        goToCard(dragDeltaX > 0 ? reelIdx - 1 : reelIdx + 1, false);
      }
    };
    reelDeck.addEventListener("pointerup", finishDrag);
    reelDeck.addEventListener("pointercancel", finishDrag);
    reelDeck.addEventListener("pointerleave", finishDrag);

    /* Card 1 interactive app switcher */
    const reelAppData = {
      csd: {
        img: "assets/csd-profile.jpg",
        alt: "Connect Smart Drive app preview",
        desc: "<strong>Connect Smart Drive:</strong> Owned client discovery, SwiftUI driver &amp; fleet flows, and TestFlight-to-App Store releases across a 15-member team."
      },
      slyyk: {
        img: "assets/slyyk-vehicle.webp",
        alt: "SLYYK Australia ride booking app preview",
        desc: "<strong>SLYYK (Australia):</strong> Coordinated Jira sprints with engineering &amp; QA, shipped Swift booking &amp; Stripe payment flows, and managed App Store rollouts."
      },
      amheer: {
        img: "assets/amheer-map.webp",
        alt: "Amheer chauffeur map reservation preview",
        desc: "<strong>Amheer (France &amp; UK):</strong> Led stakeholder reviews, Swift booking map &amp; Firebase Crashlytics updates, and TestFlight QA cycles through launch."
      }
    };
    const reelAppBtns = [...document.querySelectorAll("[data-reel-app]")];
    const reelAppImg = document.getElementById("reel-app-img");
    const reelAppDesc = document.getElementById("reel-app-desc");
    reelAppBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setPlaying(false);
        const item = reelAppData[btn.dataset.reelApp];
        if (!item) return;
        reelAppBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (reelAppImg) { reelAppImg.src = item.img; reelAppImg.alt = item.alt; }
        if (reelAppDesc) reelAppDesc.innerHTML = item.desc;
      });
    });

    /* Card 2 interactive Break-Phoenix mini simulator */
    const reelSimBox = document.getElementById("reel-phoenix-sim");
    const reelSimBadge = document.getElementById("reel-sim-badge");
    const reelSimLog = document.getElementById("reel-sim-log");
    const reelSimBtns = [...document.querySelectorAll("[data-reel-sim]")];
    const reelSimStates = {
      healthy: { badge: "200 OK · 38 ms", log: "[ok] heartbeats steady · circuit CLOSED" },
      slow: { badge: "1,420 ms · slow", log: "[classified] transient delay · restart suppressed; backoff active" },
      crash: { badge: "503 · rerouted", log: "[healed] circuit OPEN · traffic rerouted to payment-2; restart queued" }
    };
    reelSimBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setPlaying(false);
        const key = btn.dataset.reelSim;
        const cfg = reelSimStates[key];
        if (!cfg || !reelSimBox) return;
        reelSimBox.dataset.state = key;
        reelSimBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (reelSimBadge) reelSimBadge.textContent = cfg.badge;
        if (reelSimLog) reelSimLog.textContent = cfg.log;
      });
    });

    /* Card 3 interactive Bojh Nepali tap-to-book */
    const reelBojhData = [
      { msg: "“Thimi Chowk samma 3 carton lagidinu.”", veh: "Mini Van · 2T", fare: "NPR 950", meta: "Drop-off: Thimi Chowk · Cargo: 3 cartons", ne: "तपाईंको चालक बाटोमा हुनुहुन्छ।" },
      { msg: "“Kalanki bata Patan 12 bora cement pathaunu parne.”", veh: "Pickup Truck · 4T", fare: "NPR 1,650", meta: "Route: Kalanki → Patan · Cargo: 12 sacks cement", ne: "कलंकीबाट पाटनको लागि चालक तोकियो।" },
      { msg: "“Koteshwor hardware pasal ma 5 bundle pipe puryaunu.”", veh: "Flatbed Mini-Truck · 6T", fare: "NPR 2,100", meta: "Drop-off: Koteshwor Hardware · Cargo: 5 bundles pipe", ne: "मिनी-ट्रक कोटेश्वरतर्फ आउँदैछ।" }
    ];
    const reelBojhBtns = [...document.querySelectorAll("[data-reel-bojh]")];
    const rBojhMsg = document.getElementById("reel-bojh-msg");
    const rBojhVeh = document.getElementById("reel-bojh-veh");
    const rBojhFare = document.getElementById("reel-bojh-fare");
    const rBojhMeta = document.getElementById("reel-bojh-meta");
    const rBojhNe = document.getElementById("reel-bojh-ne");
    reelBojhBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setPlaying(false);
        const d = reelBojhData[Number(btn.dataset.reelBojh)];
        if (!d) return;
        reelBojhBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (rBojhMsg) rBojhMsg.textContent = d.msg;
        if (rBojhVeh) rBojhVeh.textContent = d.veh;
        if (rBojhFare) rBojhFare.textContent = d.fare;
        if (rBojhMeta) rBojhMeta.textContent = d.meta;
        if (rBojhNe) rBojhNe.textContent = d.ne;
      });
    });

    /* Card 4 interactive Credentials lens */
    const reelCredData = {
      aws: {
        badge: "Amazon Web Services · Verified",
        title: "AWS Solutions Architect — Associate",
        sub: "Issued Jun 2025 · Valid through Jun 2028 · Credential ID: 92619079…50b2",
        tags: ["VPC & Networking", "IAM & Security", "Docker & CI/CD", "PostgreSQL"]
      },
      hack: {
        badge: "1st Place Winner · Leadership",
        title: "Code for Good Hackathon + Club President",
        sub: "Won 1st place for a sustainability engineering build; led hackathons and coding events as Computer & Robotics Club President.",
        tags: ["1st Place Build", "Rapid Prototyping", "Team Leadership", "Public Demos"]
      },
      stack: {
        badge: "End-to-End Engineering",
        title: "Mobile, Backend, Cloud & AI Integration",
        sub: "Daily fluency across commercial iOS delivery, Java/Node APIs, relational/NoSQL databases, and LLM-powered workflows.",
        tags: ["Java 21 & Spring Boot", "SwiftUI & MVVM", "Node.js & React", "PostgreSQL & MongoDB", "OpenAI API"]
      }
    };
    const reelCredBtns = [...document.querySelectorAll("[data-reel-cred]")];
    const rCredBadge = document.getElementById("reel-cred-badge");
    const rCredTitle = document.getElementById("reel-cred-title");
    const rCredSub = document.getElementById("reel-cred-sub");
    const rCredTags = document.getElementById("reel-cred-tags");
    reelCredBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setPlaying(false);
        const d = reelCredData[btn.dataset.reelCred];
        if (!d) return;
        reelCredBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (rCredBadge) rCredBadge.textContent = d.badge;
        if (rCredTitle) rCredTitle.textContent = d.title;
        if (rCredSub) rCredSub.textContent = d.sub;
        if (rCredTags) {
          rCredTags.replaceChildren(...d.tags.map((t) => { const s = document.createElement("span"); s.textContent = t; return s; }));
        }
      });
    });

    /* Card 5 interactive Role-Fit Matcher */
    const reelRolePitches = {
      swe: "End-to-end builder across React, Spring Boot, Node.js, PostgreSQL, SwiftUI, Docker & CI/CD — comfortable owning features from database to UI.",
      fde: "2+ years sitting directly with international clients in Australia, France & UK to scope messy workflows, ship production code, and drive adoption.",
      backend: "Authored Phoenix (Java 21, Maven Central, 1,057 JUnit tests) plus Node.js/Express, Spring Boot, Socket.IO, MongoDB & PostgreSQL backends.",
      ios: "Shipped 3 commercial Swift/SwiftUI (MVVM) chauffeur apps with maps, Stripe payments, Firebase Auth/Crashlytics, and TestFlight-to-App Store releases."
    };
    const reelRoleBtns = [...document.querySelectorAll("[data-reel-role]")];
    const rFitPitch = document.getElementById("reel-fit-pitch");
    reelRoleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setPlaying(false);
        const pitch = reelRolePitches[btn.dataset.reelRole];
        if (!pitch) return;
        reelRoleBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (rFitPitch) rFitPitch.textContent = pitch;
      });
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
