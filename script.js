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

  /* ---------------- MY CAREER IN A NUTSHELL (WALNUT -> 6-CARD DECK) ---------------- */
  const nsShell = document.getElementById("nutshell-shell");
  const nsIntro = document.getElementById("nutshell-intro");
  const nsExperience = document.getElementById("nutshell-experience");
  const crackBtn = document.getElementById("crack-walnut-btn");
  const recloseBtn = document.getElementById("ns-reclose-btn");
  const nsViewport = document.getElementById("ns-viewport");
  const nsDeck = document.getElementById("ns-deck");
  const nsCards = [...document.querySelectorAll(".ns-card")];
  const nsSegs = [...document.querySelectorAll(".ns-seg")];
  const nsJumps = [...document.querySelectorAll("[data-ns-jump]")];
  const nsPrev = document.getElementById("ns-prev");
  const nsNext = document.getElementById("ns-next");
  const nsCounter = document.getElementById("ns-counter");
  const nsPlayBtn = document.getElementById("ns-play-btn");
  const nsPlayLabel = document.getElementById("ns-play-label");

  if (nsShell && nsDeck && nsCards.length) {
    const totalCards = nsCards.length;
    let nsIdx = 0;
    let isPlaying = false;
    let nsTimer = null;
    let dragStartX = 0;
    let dragDeltaX = 0;
    let isDragging = false;

    const restartFill = () => {
      if (!isPlaying) return;
      nsShell.classList.remove("is-playing");
      void nsShell.offsetWidth;
      nsShell.classList.add("is-playing");
    };

    const goToNsCard = (nextIdx, keepPlaying = isPlaying) => {
      nsIdx = (nextIdx + totalCards) % totalCards;
      nsCards.forEach((card, i) => {
        card.classList.toggle("is-current", i === nsIdx);
        card.style.transform = "";
      });
      if (nsCounter) nsCounter.textContent = `0${nsIdx + 1} / 0${totalCards}`;
      nsSegs.forEach((seg, i) => {
        seg.classList.toggle("is-active", i === nsIdx);
        seg.classList.toggle("is-done", i < nsIdx);
        seg.setAttribute("aria-selected", String(i === nsIdx));
      });
      nsJumps.forEach((btn, i) => btn.classList.toggle("is-active", i === nsIdx));
      if (keepPlaying) {
        restartFill();
        window.clearTimeout(nsTimer);
        nsTimer = window.setTimeout(() => goToNsCard(nsIdx + 1, true), 5000);
      }
    };

    const setNsPlaying = (active) => {
      isPlaying = active;
      window.clearTimeout(nsTimer);
      nsPlayBtn?.setAttribute("aria-pressed", String(active));
      if (nsPlayLabel) nsPlayLabel.textContent = active ? "Pause" : "Play 30s";
      if (active) {
        restartFill();
        nsTimer = window.setTimeout(() => goToNsCard(nsIdx + 1, true), 5000);
        announce("Playing 30-second nutshell tour");
      } else {
        nsShell.classList.remove("is-playing");
      }
    };

    /* Crack Open Walnut Interaction */
    crackBtn?.addEventListener("click", () => {
      if (nsShell.dataset.state !== "closed") return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const openDeck = () => {
        nsShell.dataset.state = "open";
        if (nsIntro) nsIntro.hidden = true;
        if (nsExperience) nsExperience.hidden = false;
        goToNsCard(0, false);
        nsViewport?.focus({ preventScroll: true });
        announce("Walnut cracked open. Exploring 6 career cards.");
      };
      if (reduceMotion) {
        openDeck();
      } else {
        nsShell.dataset.state = "cracking";
        window.setTimeout(openDeck, 460);
      }
    });

    /* Re-close Walnut to Replay */
    recloseBtn?.addEventListener("click", () => {
      setNsPlaying(false);
      nsShell.dataset.state = "closed";
      if (nsExperience) nsExperience.hidden = true;
      if (nsIntro) nsIntro.hidden = false;
      crackBtn?.focus({ preventScroll: true });
    });

    nsPrev?.addEventListener("click", () => { setNsPlaying(false); goToNsCard(nsIdx - 1, false); });
    nsNext?.addEventListener("click", () => { setNsPlaying(false); goToNsCard(nsIdx + 1, false); });
    nsSegs.forEach((seg) => seg.addEventListener("click", () => { setNsPlaying(false); goToNsCard(Number(seg.dataset.nsIdx), false); }));
    nsJumps.forEach((btn) => btn.addEventListener("click", () => { setNsPlaying(false); goToNsCard(Number(btn.dataset.nsJump), false); }));
    nsPlayBtn?.addEventListener("click", () => setNsPlaying(!isPlaying));

    nsViewport?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); setNsPlaying(false); goToNsCard(nsIdx - 1, false); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setNsPlaying(false); goToNsCard(nsIdx + 1, false); }
    });

    /* Tactile Drag & 3D Tilt Swipe */
    nsDeck.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragDeltaX = 0;
    });
    nsDeck.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      dragDeltaX = e.clientX - dragStartX;
      const activeCard = nsCards[nsIdx];
      if (activeCard) {
        const clamped = Math.max(-160, Math.min(160, dragDeltaX));
        activeCard.style.transform = `translateX(${clamped * 0.7}px) rotate(${clamped * 0.025}deg) rotateY(${clamped * -0.04}deg)`;
      }
    });
    const finishNsDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      const activeCard = nsCards[nsIdx];
      if (activeCard) activeCard.style.transform = "";
      if (Math.abs(dragDeltaX) > 52) {
        setNsPlaying(false);
        goToNsCard(dragDeltaX > 0 ? nsIdx - 1 : nsIdx + 1, false);
      }
    };
    nsDeck.addEventListener("pointerup", finishNsDrag);
    nsDeck.addEventListener("pointercancel", finishNsDrag);
    nsDeck.addEventListener("pointerleave", finishNsDrag);

    /* Card 1: Talks / Thinks / Solves / Delivers */
    const verbCopy = {
      talks: { label: "Client-facing engineering", text: "I sit directly with international clients to untangle messy business workflows — before a single ticket hits Jira." },
      thinks: { label: "Product & systems scoping", text: "I translate ambiguous ideas into scoped requirements, clean architectures, and realistic sprint milestones." },
      solves: { label: "Full-stack & mobile craft", text: "Hands-on across SwiftUI, Java 21/Spring Boot, Node.js, React, PostgreSQL, MongoDB, AWS, and AI integrations." },
      delivers: { label: "Tested, shipped outcomes", text: "From TestFlight beta reviews to App Store launches and Maven Central releases with 1,057 passing JUnit tests." }
    };
    const verbBtns = [...document.querySelectorAll("[data-ns-verb]")];
    const verbLabel = document.getElementById("ns-verb-label");
    const verbText = document.getElementById("ns-verb-copy");
    verbBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setNsPlaying(false);
        const item = verbCopy[btn.dataset.nsVerb];
        if (!item) return;
        verbBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (verbLabel) verbLabel.textContent = item.label;
        if (verbText) verbText.textContent = item.text;
      });
    });

    /* Card 2: CoreDreams 3-App Switcher */
    const nsApps = {
      csd: { img: "assets/csd-profile.jpg", alt: "Connect Smart Drive app screenshot", html: "<strong>Connect Smart Drive:</strong> Owned client discovery, SwiftUI driver &amp; fleet flows, and TestFlight-to-App Store releases across a 15-member team." },
      slyyk: { img: "assets/slyyk-vehicle.webp", alt: "SLYYK ride booking app screenshot", html: "<strong>SLYYK (Australia):</strong> Aligned Jira sprints with engineering &amp; QA, contributed Swift booking &amp; Stripe flows, and rolled out App Store releases." },
      amheer: { img: "assets/amheer-map.webp", alt: "Amheer chauffeur app screenshot", html: "<strong>Amheer (France &amp; UK):</strong> Led client reviews, Swift map &amp; Firebase Crashlytics updates, and TestFlight beta cycles through launch." }
    };
    const nsAppBtns = [...document.querySelectorAll("[data-ns-app]")];
    const nsExpImg = document.getElementById("ns-exp-img");
    const nsExpDetail = document.getElementById("ns-exp-detail");
    nsAppBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setNsPlaying(false);
        const a = nsApps[btn.dataset.nsApp];
        if (!a) return;
        nsAppBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (nsExpImg) { nsExpImg.src = a.img; nsExpImg.alt = a.alt; }
        if (nsExpDetail) nsExpDetail.innerHTML = a.html;
      });
    });

    /* Card 3: Bojh Nepali Parser */
    const nsBojhItems = [
      { msg: "“Thimi Chowk samma 3 carton lagidinu.”", veh: "Mini Van · 2T", fare: "NPR 950", meta: "Drop-off: Thimi Chowk · 3 cartons", ne: "तपाईंको चालक बाटोमा हुनुहुन्छ।" },
      { msg: "“Kalanki bata Patan 12 bora cement pathaunu parne.”", veh: "Pickup Truck · 4T", fare: "NPR 1,650", meta: "Route: Kalanki → Patan · 12 sacks cement", ne: "कलंकीबाट पाटनको लागि चालक तोकियो।" },
      { msg: "“Koteshwor hardware pasal ma 5 bundle pipe puryaunu.”", veh: "Flatbed Mini-Truck · 6T", fare: "NPR 2,100", meta: "Drop-off: Koteshwor Hardware · 5 bundles pipe", ne: "मिनी-ट्रक कोटेश्वरतर्फ आउँदैछ।" }
    ];
    const nsBojhBtns = [...document.querySelectorAll("[data-ns-bojh]")];
    const nsBojhMsg = document.getElementById("ns-bojh-msg");
    const nsBojhVeh = document.getElementById("ns-bojh-veh");
    const nsBojhFare = document.getElementById("ns-bojh-fare");
    const nsBojhMeta = document.getElementById("ns-bojh-meta");
    const nsBojhNe = document.getElementById("ns-bojh-ne");
    nsBojhBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setNsPlaying(false);
        const d = nsBojhItems[Number(btn.dataset.nsBojh)];
        if (!d) return;
        nsBojhBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (nsBojhMsg) nsBojhMsg.textContent = d.msg;
        if (nsBojhVeh) nsBojhVeh.textContent = d.veh;
        if (nsBojhFare) nsBojhFare.textContent = d.fare;
        if (nsBojhMeta) nsBojhMeta.textContent = d.meta;
        if (nsBojhNe) nsBojhNe.textContent = d.ne;
      });
    });

    /* Card 4: Phoenix Interactive Console */
    const nsSim = document.getElementById("ns-phoenix-sim");
    const nsSimPill = document.getElementById("ns-sim-pill");
    const nsSimOut = document.getElementById("ns-sim-out");
    const nsSimBtns = [...document.querySelectorAll("[data-ns-sim]")];
    const nsSimMap = {
      healthy: { pill: "200 OK · 38 ms", out: "[ok] heartbeats steady · circuit CLOSED" },
      slow: { pill: "1,420 ms · slow", out: "[classified] transient delay · restart suppressed; backoff active" },
      crash: { pill: "503 · rerouted", out: "[healed] circuit OPEN · rerouted to payment-2; restart queued" }
    };
    nsSimBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setNsPlaying(false);
        const key = btn.dataset.nsSim;
        const cfg = nsSimMap[key];
        if (!cfg || !nsSim) return;
        nsSim.dataset.state = key;
        nsSimBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (nsSimPill) nsSimPill.textContent = cfg.pill;
        if (nsSimOut) nsSimOut.textContent = cfg.out;
      });
    });

    /* Card 6: Role Fit Selector */
    const nsRoles = {
      swe: "Full-lifecycle builder across Java/Spring Boot, Node.js, React, SwiftUI, PostgreSQL, Docker & AWS — owning features from database to UI.",
      fde: "2+ years working directly with clients in Australia, France & UK to scope messy workflows, ship production code, and keep stakeholders happy.",
      backend: "Published Phoenix (Java 21, Maven Central, 1,057 JUnit tests) plus Node.js/Express, Spring Boot, Socket.IO, MongoDB & PostgreSQL backends.",
      ios: "Shipped 3 commercial Swift/SwiftUI (MVVM) chauffeur apps with maps, Stripe payments, Firebase Auth/Crashlytics & TestFlight-to-App Store releases."
    };
    const nsRoleBtns = [...document.querySelectorAll("[data-ns-role]")];
    const nsRoleOut = document.getElementById("ns-role-readout");
    nsRoleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setNsPlaying(false);
        const txt = nsRoles[btn.dataset.nsRole];
        if (!txt) return;
        nsRoleBtns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (nsRoleOut) nsRoleOut.textContent = txt;
      });
    });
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
