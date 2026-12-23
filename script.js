/* ==========================================================================
   For Ammu — 4-Month Anniversary Microsite
   Vanilla ES6 | Zero dependencies | 60fps GPU-accelerated interactions
   ========================================================================== */

(() => {
  "use strict";

  // Elements
  const body = document.body;
  const envelopeTilt = document.getElementById("envelopeTilt");
  const envelope = document.getElementById("envelope");
  const waxSealBtn = document.getElementById("waxSealBtn");
  const letterOverlay = document.getElementById("letterOverlay");
  const letterScrollWrap = document.getElementById("letterScrollWrap");
  const letterDialogTitle = document.getElementById("letterDialogTitle");
  const resealBtn = document.getElementById("resealBtn");
  const polaroidBtn = document.getElementById("polaroidBtn");
  const polaroidImg = document.getElementById("polaroidImg");
  const photoLightbox = document.getElementById("photoLightbox");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxImg = document.getElementById("lightboxImg");
  const fxLayer = document.getElementById("fxLayer");
  const envelopeCarousel = document.getElementById("envelopeCarousel");
  const carouselSlides = envelopeCarousel
    ? Array.from(envelopeCarousel.querySelectorAll(".carousel-slide"))
    : [];
  const carouselDots = Array.from(document.querySelectorAll(".carousel-dot"));
  const tapPrompt = document.getElementById("tapPrompt");
  const tapPromptText = document.getElementById("tapPromptText");
  const envelope5 = document.getElementById("envelope5");
  const waxSealBtn5 = document.getElementById("waxSealBtn5");

  // Preferences
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canHoverTilt = window.matchMedia("(hover: hover) and (pointer: fine)");
  let prefersReducedMotion = reducedMotionQuery.matches;

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", (event) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        resetEnvelopeTilt();
      }
    });
  }

  // State Machine
  let state = "sealed"; // "sealed" | "opening" | "open" | "closing"
  let isLightboxOpen = false;
  let isPhotoMissing = false;
  let activeTimers = [];

  const schedule = (fn, delay) => {
    const id = window.setTimeout(() => {
      activeTimers = activeTimers.filter((t) => t !== id);
      fn();
    }, delay);
    activeTimers.push(id);
    return id;
  };

  const clearScheduled = () => {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers = [];
  };

  // ==========================================================================
  // Photo Integrity Fallback (keeps Polaroid graceful if us.jpg is absent)
  // ==========================================================================
  const handlePhotoMissing = () => {
    isPhotoMissing = true;
    polaroidBtn.classList.add("is-missing");
    polaroidBtn.setAttribute("aria-disabled", "true");
  };

  const handlePhotoLoaded = () => {
    isPhotoMissing = false;
    polaroidBtn.classList.remove("is-missing");
    polaroidBtn.removeAttribute("aria-disabled");
  };

  polaroidImg.addEventListener("error", handlePhotoMissing);
  polaroidImg.addEventListener("load", handlePhotoLoaded);
  if (polaroidImg.complete && polaroidImg.naturalWidth === 0) {
    handlePhotoMissing();
  }

  // ==========================================================================
  // Envelope Soft 3D Cursor Tilt (desktop fine pointer only)
  // ==========================================================================
  let tiltRaf = null;
  let targetTiltX = 0;
  let targetTiltY = 0;

  const applyTilt = () => {
    tiltRaf = null;
    envelopeTilt.style.setProperty("--tilt-x", `${targetTiltX.toFixed(2)}deg`);
    envelopeTilt.style.setProperty("--tilt-y", `${targetTiltY.toFixed(2)}deg`);
  };

  const resetEnvelopeTilt = () => {
    targetTiltX = 0;
    targetTiltY = 0;
    if (tiltRaf === null) {
      tiltRaf = window.requestAnimationFrame(applyTilt);
    }
  };

  envelope.addEventListener("pointermove", (event) => {
    if (state !== "sealed" || prefersReducedMotion || !canHoverTilt.matches) return;
    const rect = envelope.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    targetTiltX = Math.max(-5, Math.min(5, -ny * 8.5));
    targetTiltY = Math.max(-5, Math.min(5, nx * 9.5));

    if (tiltRaf === null) {
      tiltRaf = window.requestAnimationFrame(applyTilt);
    }
  });

  envelope.addEventListener("pointerleave", resetEnvelopeTilt);

  // ==========================================================================
  // Wax Seal Burst Effect (crimson / blush hearts + subtle rose-gold sparks)
  // ==========================================================================
  const spawnSealBurst = () => {
    if (prefersReducedMotion || !fxLayer) return;

    const rect = waxSealBtn.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    const heartColors = ["#9E1B32", "#C82D49", "#E89BAE", "#F4BAC9", "#D44A64"];
    const totalHearts = 12;
    const totalSparks = 8;

    const makeCleanup = (el, maxMs) => {
      let removed = false;
      const cleanup = () => {
        if (removed) return;
        removed = true;
        el.remove();
      };
      el.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, maxMs);
    };

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < totalHearts; i += 1) {
      const angle = (Math.PI * 2 * i) / totalHearts + (Math.random() - 0.5) * 0.45;
      const dist = 54 + Math.random() * 68;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 20;
      const size = 10 + Math.random() * 10;
      const dur = 680 + Math.random() * 300;
      const rot = (Math.random() - 0.5) * 80;

      const node = document.createElement("span");
      node.className = "seal-burst-particle is-heart";
      node.style.setProperty("--x", `${originX}px`);
      node.style.setProperty("--y", `${originY}px`);
      node.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      node.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      node.style.setProperty("--size", `${size.toFixed(1)}px`);
      node.style.setProperty("--dur", `${dur.toFixed(0)}ms`);
      node.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      node.style.setProperty("--color", heartColors[i % heartColors.length]);
      node.innerHTML =
        '<svg viewBox="0 0 18 16" fill="currentColor" aria-hidden="true"><path d="M9 14.8S1.6 10.2 1.6 5.1C1.6 2.8 3.4 1 5.6 1c1.4 0 2.7.8 3.4 2 .7-1.2 2-2 3.4-2 2.2 0 4 1.8 4 4.1 0 5.1-7.4 9.7-7.4 9.7Z"/></svg>';

      makeCleanup(node, dur + 200);
      fragment.appendChild(node);
    }

    for (let i = 0; i < totalSparks; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 34 + Math.random() * 58;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 14;
      const dur = 500 + Math.random() * 260;

      const spark = document.createElement("span");
      spark.className = "seal-burst-particle is-spark";
      spark.style.setProperty("--x", `${originX}px`);
      spark.style.setProperty("--y", `${originY}px`);
      spark.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      spark.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      spark.style.setProperty("--dur", `${dur.toFixed(0)}ms`);
      spark.style.setProperty("--rot", "0deg");

      makeCleanup(spark, dur + 180);
      fragment.appendChild(spark);
    }

    fxLayer.appendChild(fragment);
  };

  // ==========================================================================
  // Multi-Stage Envelope Open & Close Choreography
  // ==========================================================================
  const openEnvelope = () => {
    if (state !== "sealed") return;
    clearScheduled();
    state = "opening";
    resetEnvelopeTilt();

    waxSealBtn.setAttribute("aria-expanded", "true");
    letterScrollWrap.scrollTop = 0;

    if (prefersReducedMotion) {
      body.classList.add(
        "is-opening",
        "is-seal-broken",
        "is-flap-open",
        "is-flap-behind",
        "is-letter-emerged",
        "is-env-receded",
        "is-letter-open",
        "is-modal-open",
        "is-open"
      );
      letterOverlay.setAttribute("aria-hidden", "false");
      state = "open";
      letterDialogTitle.setAttribute("tabindex", "-1");
      letterDialogTitle.focus({ preventScroll: true });
      return;
    }

    // Step 1: Dissolve wax seal with heart burst
    body.classList.add("is-opening", "is-seal-broken");
    spawnSealBurst();

    // Step 2: Rotate top flap smoothly open in 3D
    schedule(() => {
      body.classList.add("is-flap-open");
    }, 220);

    // Drop flap behind rising letter right as it passes vertical (90deg)
    schedule(() => {
      body.classList.add("is-flap-behind");
    }, 570);

    // Step 3: Slide warm ivory letter sheet upward out of pocket
    schedule(() => {
      body.classList.add("is-letter-emerged");
    }, 700);

    // Step 4: Softly recede envelope & expand into full reading view
    schedule(() => {
      body.classList.add("is-env-receded", "is-letter-open", "is-modal-open");
      letterOverlay.setAttribute("aria-hidden", "false");
    }, 1360);

    schedule(() => {
      body.classList.add("is-open");
      state = "open";
      letterDialogTitle.setAttribute("tabindex", "-1");
      letterDialogTitle.focus({ preventScroll: true });
    }, 1980);
  };

  const closeAndReseal = ({ restoreFocus = false } = {}) => {
    if (state !== "open") return;
    if (isLightboxOpen) closeLightbox({ restoreFocus: false });

    clearScheduled();
    state = "closing";

    body.classList.remove("is-open", "is-letter-open", "is-modal-open");
    letterOverlay.setAttribute("aria-hidden", "true");

    if (prefersReducedMotion) {
      body.classList.remove(
        "is-env-receded",
        "is-letter-emerged",
        "is-flap-behind",
        "is-flap-open",
        "is-seal-broken",
        "is-opening"
      );
      waxSealBtn.setAttribute("aria-expanded", "false");
      letterScrollWrap.scrollTop = 0;
      state = "sealed";
      if (restoreFocus) {
        waxSealBtn.focus({ preventScroll: true });
      }
      return;
    }

    // Bring envelope gently back into center stage
    schedule(() => {
      body.classList.remove("is-env-receded");
      letterScrollWrap.scrollTop = 0;
    }, 220);

    // Tuck emerging letter card back into the envelope pocket
    schedule(() => {
      body.classList.remove("is-letter-emerged");
    }, 480);

    // Rotate top flap back down
    schedule(() => {
      body.classList.remove("is-flap-open");
    }, 1020);

    // Bring flap in front of pocket right as it crosses vertical (90deg)
    schedule(() => {
      body.classList.remove("is-flap-behind");
    }, 1370);

    // Reform wax seal & restore title / prompt
    schedule(() => {
      body.classList.remove("is-seal-broken", "is-opening");
      waxSealBtn.setAttribute("aria-expanded", "false");
      state = "sealed";
      if (restoreFocus) {
        waxSealBtn.focus({ preventScroll: true });
      }
    }, 1680);
  };

  waxSealBtn.addEventListener("click", openEnvelope);
  resealBtn.addEventListener("click", (event) => {
    closeAndReseal({ restoreFocus: event.detail === 0 });
  });

  // Subtle backdrop click outside the letter card also closes & reseals
  letterScrollWrap.addEventListener("click", (event) => {
    if (event.target === letterScrollWrap && state === "open") {
      closeAndReseal({ restoreFocus: false });
    }
  });

  // ==========================================================================
  // Polaroid Zoom Lightbox
  // ==========================================================================
  const openLightbox = () => {
    if (isPhotoMissing || state !== "open") return;
    isLightboxOpen = true;
    lightboxImg.src = polaroidImg.currentSrc || polaroidImg.src;
    photoLightbox.classList.add("is-visible");
    photoLightbox.setAttribute("aria-hidden", "false");
    lightboxClose.focus({ preventScroll: true });
  };

  const closeLightbox = ({ restoreFocus = false } = {}) => {
    if (!isLightboxOpen) return;
    isLightboxOpen = false;
    photoLightbox.classList.remove("is-visible");
    photoLightbox.setAttribute("aria-hidden", "true");
    if (restoreFocus) {
      polaroidBtn.focus({ preventScroll: true });
    }
  };

  polaroidBtn.addEventListener("click", openLightbox);
  lightboxClose.addEventListener("click", (event) => {
    closeLightbox({ restoreFocus: event.detail === 0 });
  });
  photoLightbox.addEventListener("click", (event) => {
    if (event.target === photoLightbox) {
      closeLightbox({ restoreFocus: false });
    }
  });

  // Escape key closes lightbox first, then reseals letter
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (isLightboxOpen) {
      event.preventDefault();
      closeLightbox({ restoreFocus: true });
    } else if (state === "open") {
      event.preventDefault();
      closeAndReseal({ restoreFocus: true });
    }
  });

  // ==========================================================================
  // Interactive Heart Emoji Cursor & Touch Trail
  // ==========================================================================
  const TRAIL_EMOJIS = ["❤️", "🩷", "💖", "🤍", "💕"];
  const MIN_INTERVAL_MS = 52;
  const MIN_DISTANCE_PX = 24;
  const MAX_ACTIVE_HEARTS = 36;

  let lastSpawnTime = 0;
  let lastSpawnX = -999;
  let lastSpawnY = -999;
  let activeHearts = 0;

  const spawnTrailHeart = (x, y) => {
    if (prefersReducedMotion || !fxLayer || activeHearts >= MAX_ACTIVE_HEARTS) return;

    const emoji = TRAIL_EMOJIS[Math.floor(Math.random() * TRAIL_EMOJIS.length)];
    const scale = 0.7 + Math.random() * 0.6; // 0.7 to 1.3
    const driftX = (Math.random() - 0.5) * 64; // gentle horizontal drift
    const riseY = -(68 + Math.random() * 52); // gentle upward float
    const rotStart = (Math.random() - 0.5) * 32;
    const rotEnd = rotStart + (Math.random() - 0.5) * 44;
    const dur = 900 + Math.random() * 300; // 900ms - 1200ms

    const el = document.createElement("span");
    el.className = "trail-heart";
    el.textContent = emoji;
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
    el.style.setProperty("--scale", scale.toFixed(2));
    el.style.setProperty("--drift-x", `${driftX.toFixed(1)}px`);
    el.style.setProperty("--rise-y", `${riseY.toFixed(1)}px`);
    el.style.setProperty("--rot-start", `${rotStart.toFixed(1)}deg`);
    el.style.setProperty("--rot-end", `${rotEnd.toFixed(1)}deg`);
    el.style.setProperty("--dur", `${dur.toFixed(0)}ms`);

    activeHearts += 1;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      activeHearts = Math.max(0, activeHearts - 1);
      el.remove();
    };

    el.addEventListener("animationend", cleanup, { once: true });
    window.setTimeout(cleanup, dur + 200);

    fxLayer.appendChild(el);
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastSpawnTime < MIN_INTERVAL_MS) return;

      const dx = event.clientX - lastSpawnX;
      const dy = event.clientY - lastSpawnY;
      if (dx * dx + dy * dy < MIN_DISTANCE_PX * MIN_DISTANCE_PX) return;

      lastSpawnTime = now;
      lastSpawnX = event.clientX;
      lastSpawnY = event.clientY;
      spawnTrailHeart(event.clientX, event.clientY);
    },
    { passive: true }
  );

  // ==========================================================================
  // Scrollable Monthly Envelope Carousel & Locked Month 5 Feedback
  // ==========================================================================
  let activeSlideIndex = 0;
  let scrollRaf = null;
  let lockFeedbackTimer = null;

  const setActiveSlide = (index) => {
    const clamped = Math.max(0, Math.min(carouselSlides.length - 1, index));
    if (clamped === activeSlideIndex) return;
    activeSlideIndex = clamped;

    carouselDots.forEach((dot, i) => {
      const isCurrent = i === clamped;
      dot.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    if (tapPrompt && tapPromptText) {
      const isLockedSlide = carouselSlides[clamped]?.classList.contains("is-locked");
      tapPrompt.classList.toggle("is-locked-hint", Boolean(isLockedSlide));
      tapPromptText.textContent = isLockedSlide
        ? "Locked until Month 5"
        : "Tap the seal to open";
    }
  };

  if (envelopeCarousel && carouselSlides.length > 0) {
    const syncSlideFromScroll = () => {
      scrollRaf = null;
      const carouselRect = envelopeCarousel.getBoundingClientRect();
      const centerX = carouselRect.left + carouselRect.width / 2;
      let closestIdx = 0;
      let closestDist = Infinity;

      carouselSlides.forEach((slide, idx) => {
        const rect = slide.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - centerX);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveSlide(closestIdx);
    };

    envelopeCarousel.addEventListener(
      "scroll",
      () => {
        if (scrollRaf === null) {
          scrollRaf = window.requestAnimationFrame(syncSlideFromScroll);
        }
      },
      { passive: true }
    );

    carouselDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        if (state !== "sealed") return;
        const targetIndex = Number(dot.dataset.target);
        const targetSlide = carouselSlides[targetIndex];
        if (!targetSlide) return;
        targetSlide.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          inline: "center",
          block: "nearest"
        });
      });
    });
  }

  if (waxSealBtn5 && envelope5) {
    waxSealBtn5.addEventListener("click", () => {
      if (envelopeCarousel && activeSlideIndex !== 1) {
        carouselSlides[1]?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          inline: "center",
          block: "nearest"
        });
      }

      if (!prefersReducedMotion) {
        envelope5.classList.remove("is-shaking");
        // Force reflow so rapid taps replay the shake
        void envelope5.offsetWidth;
        envelope5.classList.add("is-shaking");
      }

      if (tapPromptText) {
        tapPromptText.textContent = "Locked until Month 5 — opens soon ♡";
        if (lockFeedbackTimer) window.clearTimeout(lockFeedbackTimer);
        lockFeedbackTimer = window.setTimeout(() => {
          lockFeedbackTimer = null;
          if (carouselSlides[activeSlideIndex]?.classList.contains("is-locked")) {
            tapPromptText.textContent = "Locked until Month 5";
          }
        }, 2200);
      }
    });

    envelope5.addEventListener("animationend", () => {
      envelope5.classList.remove("is-shaking");
    });
  }

  window.addEventListener(
    "pointerdown",
    (event) => {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastSpawnTime < 40) return;

      lastSpawnTime = now;
      lastSpawnX = event.clientX;
      lastSpawnY = event.clientY;
      spawnTrailHeart(event.clientX, event.clientY);
    },
    { passive: true }
  );
})();
