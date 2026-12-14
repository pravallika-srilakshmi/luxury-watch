/* ==========================================================================
   FOSSIL SIGNATURE — MOTION-FLOW CHOREOGRAPHY ENGINE
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const header = document.getElementById('siteHeader');
  const progressFill = document.getElementById('scrollProgressFill');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  const heroSection = document.getElementById('intro');
  const heroVideoStage = document.getElementById('heroVideoStage');
  const introVideo = document.getElementById('introVideo');

  const workSection = document.getElementById('work');
  const workVideoLayer = document.getElementById('workVideoLayer');
  const workVideo = document.getElementById('workVideo');
  const workHalo = document.getElementById('workHalo');
  const beat1 = document.getElementById('motionBeat1');
  const beat2 = document.getElementById('motionBeat2');
  const beat3 = document.getElementById('motionBeat3');
  const beat4 = document.getElementById('motionBeat4');
  const workBeats = [beat1, beat2, beat3, beat4];
  const dot1 = document.getElementById('phaseDot1');
  const dot2 = document.getElementById('phaseDot2');
  const dot3 = document.getElementById('phaseDot3');
  const dot4 = document.getElementById('phaseDot4');
  const workDots = [dot1, dot2, dot3, dot4];

  const remainSection = document.getElementById('remain');
  const showcaseImage = document.getElementById('showcaseImage');

  const slidesSection = document.getElementById('slides');
  const slideTrack = document.getElementById('slideTrack');
  const slideItems = Array.from(document.querySelectorAll('.luxury-slide'));
  const slideIndicators = Array.from(document.querySelectorAll('.slide-indicator'));
  const slidePrevBtn = document.getElementById('slidePrevBtn');
  const slideNextBtn = document.getElementById('slideNextBtn');

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const lerp = (start, end, factor) => start + (end - start) * factor;

  /* ------------------------------------------------------------------------
     1. Ensure seamless autoplay on muted watch videos
     ------------------------------------------------------------------------ */
  [introVideo, workVideo].forEach((vid) => {
    if (!vid) return;
    vid.muted = true;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback: retry on first user interaction if browser blocked autoplay
        const unlock = () => {
          vid.play().catch(() => { });
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('scroll', unlock);
        };
        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('scroll', unlock, { once: true });
      });
    }
  });

  /* ------------------------------------------------------------------------
     2. Subtle Ambient Gold Dust Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('gold-dust-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particleCount = Math.min(44, Math.floor((width * height) / 36000));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.1 - Math.random() * 0.24,
      alpha: 0.12 + Math.random() * 0.42,
      twinkle: Math.random() * Math.PI * 2,
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function drawDust() {
      ctx.clearRect(0, 0, width, height);
      for (const pt of particles) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.twinkle += 0.018;

        if (pt.y < -10) pt.y = height + 10;
        if (pt.x < -10) pt.x = width + 10;
        if (pt.x > width + 10) pt.x = -10;

        const a = pt.alpha * (0.65 + 0.35 * Math.sin(pt.twinkle));
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 219, 146, ${a.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(drawDust);
    }
    requestAnimationFrame(drawDust);
  }

  /* ------------------------------------------------------------------------
     3. Intersection Observer for Section 3 Reveals & Active Nav Highlight
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal-on-scroll, .slide-reveal-right');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -6% 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     3b. Grand Automatic Rightward Sliding Carousel (#slides, 6 Slides)
     ------------------------------------------------------------------------ */
  const slideCount = slideItems.length;
  let virtualSlide = 0;
  let slideUnlockTimer = null;
  let isSliding = false;

  function scheduleSlideUnlock() {
    if (slideUnlockTimer) window.clearTimeout(slideUnlockTimer);
    slideUnlockTimer = window.setTimeout(() => {
      isSliding = false;
    }, prefersReducedMotion ? 0 : 980);
  }

  function applyTrackOffset(vIdx, animate = true) {
    if (!slideTrack || slideCount === 0) return;
    if (!animate) {
      slideTrack.style.transition = 'none';
    }
    slideTrack.style.transform = `translate3d(${-vIdx * 100}%, 0, 0)`;
    if (!animate) {
      void slideTrack.offsetWidth;
      slideTrack.style.transition = '';
    }
  }

  function updateIndicators(idx) {
    slideIndicators.forEach((ind, i) => {
      ind.classList.toggle('active', i === idx);
    });
  }

  if (slideTrack && slideCount > 1) {
    // Append trailing clone of Slide 1 so sliding right-to-left loops seamlessly after Slide 6
    const wrapClone = slideItems[0].cloneNode(true);
    wrapClone.setAttribute('aria-hidden', 'true');
    slideTrack.appendChild(wrapClone);
    applyTrackOffset(0, false);

    slideTrack.addEventListener('transitionend', (e) => {
      if (e.target !== slideTrack || e.propertyName !== 'transform') return;
      if (virtualSlide === slideCount) {
        virtualSlide = 0;
        applyTrackOffset(0, false);
      }
      if (slideUnlockTimer) window.clearTimeout(slideUnlockTimer);
      isSliding = false;
    });
  }

  function advanceSlide() {
    if (slideCount <= 1 || isSliding) return;
    isSliding = true;
    virtualSlide += 1;
    updateIndicators(virtualSlide % slideCount);
    applyTrackOffset(virtualSlide, true);
    scheduleSlideUnlock();
  }

  function prevSlide() {
    if (slideCount <= 1 || isSliding) return;
    isSliding = true;
    if (virtualSlide === 0) {
      virtualSlide = slideCount;
      applyTrackOffset(slideCount, false);
    }
    virtualSlide -= 1;
    updateIndicators(virtualSlide % slideCount);
    applyTrackOffset(virtualSlide, true);
    scheduleSlideUnlock();
  }

  function goToSlide(targetIdx) {
    if (slideCount <= 1 || isSliding) return;
    const normalized = ((targetIdx % slideCount) + slideCount) % slideCount;
    if (normalized === virtualSlide % slideCount) return;
    isSliding = true;
    virtualSlide = normalized;
    updateIndicators(virtualSlide);
    applyTrackOffset(virtualSlide, true);
    scheduleSlideUnlock();
  }

  let slideTimer = null;
  let manualResumeTimer = null;
  let isSlidesVisible = false;

  function startSlideshow() {
    if (prefersReducedMotion || slideCount <= 1 || slideTimer || !isSlidesVisible) return;
    slideTimer = window.setInterval(advanceSlide, 6000);
  }

  function stopSlideshow() {
    if (slideTimer) {
      window.clearInterval(slideTimer);
      slideTimer = null;
    }
    if (manualResumeTimer) {
      window.clearTimeout(manualResumeTimer);
      manualResumeTimer = null;
    }
  }

  function resetAutoPlayAfterManual() {
    stopSlideshow();
    if (prefersReducedMotion || slideCount <= 1 || !isSlidesVisible) return;
    // Allow generous reading time (9s) after manual navigation before resuming 6s auto-advance
    manualResumeTimer = window.setTimeout(() => {
      manualResumeTimer = null;
      startSlideshow();
    }, 9000);
  }

  if (slidePrevBtn) {
    slidePrevBtn.addEventListener('click', () => {
      prevSlide();
      resetAutoPlayAfterManual();
    });
  }

  if (slideNextBtn) {
    slideNextBtn.addEventListener('click', () => {
      advanceSlide();
      resetAutoPlayAfterManual();
    });
  }

  slideIndicators.forEach((indicator) => {
    indicator.addEventListener('click', () => {
      const targetIdx = Number(indicator.dataset.slide);
      if (!Number.isNaN(targetIdx)) {
        goToSlide(targetIdx);
        resetAutoPlayAfterManual();
      }
    });
  });

  if (!prefersReducedMotion && slideCount > 1) {
    if (slidesSection && 'IntersectionObserver' in window) {
      const slideVisibilityObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isSlidesVisible = entry.isIntersecting;
            if (isSlidesVisible) {
              startSlideshow();
            } else {
              stopSlideshow();
            }
          });
        },
        { threshold: 0.15 }
      );
      slideVisibilityObserver.observe(slidesSection);
    } else {
      isSlidesVisible = true;
      startSlideshow();
    }
  }

  /* ------------------------------------------------------------------------
     4. Pointer Parallax for Hero Luxury Depth
     ------------------------------------------------------------------------ */
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  if (!prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     5. Smooth 60fps Scroll Motion-Flow Loop
     ------------------------------------------------------------------------ */
  let lastScrollY = window.scrollY;
  let smoothWorkProgress = 0;
  let smoothVelocity = 0;

  function updateMotionFlow() {
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight;
    const docMax = document.documentElement.scrollHeight - viewportH;
    const globalProgress = docMax > 0 ? clamp(scrollY / docMax, 0, 1) : 0;

    // Global progress bar & header polish
    if (progressFill) {
      progressFill.style.width = `${(globalProgress * 100).toFixed(2)}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }

    // Active navigation link detection
    const sections = [
      { id: 'intro', el: heroSection },
      { id: 'work', el: workSection },
      { id: 'remain', el: remainSection },
      { id: 'slides', el: slidesSection },
    ];
    let currentSection = 'intro';
    const triggerY = scrollY + viewportH * 0.4;
    for (const sec of sections) {
      if (sec.el && triggerY >= sec.el.offsetTop) {
        currentSection = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === currentSection);
    });

    // Scroll velocity for subtle watch playback acceleration
    const rawVelocity = Math.abs(scrollY - lastScrollY);
    lastScrollY = scrollY;
    smoothVelocity = lerp(smoothVelocity, clamp(rawVelocity / 45, 0, 1.1), 0.12);

    // Smooth pointer lerp
    smoothPointerX = lerp(smoothPointerX, pointerX, 0.06);
    smoothPointerY = lerp(smoothPointerY, pointerY, 0.06);

    if (!prefersReducedMotion) {
      // --- SECTION 1 (INTRO) MOTION ---
      if (heroSection && heroVideoStage) {
        const heroProgress = clamp(scrollY / viewportH, 0, 1.2);
        const scale = 1 + heroProgress * 0.09;
        const driftY = heroProgress * 46 + smoothPointerY * 8;
        const driftX = smoothPointerX * 10;
        const opacity = clamp(1 - heroProgress * 0.72, 0.25, 1);

        heroVideoStage.style.transform = `translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        heroVideoStage.style.opacity = opacity.toFixed(3);
      }

      // --- SECTION 2 (WORK) MOTION-FLOW STICKY STAGE ---
      if (workSection && workVideoLayer) {
        const workTop = workSection.offsetTop;
        const workSpan = Math.max(workSection.offsetHeight - viewportH, 1);
        const targetWorkProgress = clamp((scrollY - workTop) / workSpan, 0, 1);
        smoothWorkProgress = lerp(smoothWorkProgress, targetWorkProgress, 0.1);
        const p = smoothWorkProgress;

        // Watch animation scales gently and glides vertically on scroll
        const watchScale = 0.96 + Math.sin(p * Math.PI) * 0.08;
        const watchTranslateY = (0.5 - p) * 20;
        workVideoLayer.style.transform = `translate3d(0, ${watchTranslateY.toFixed(2)}px, 0) scale(${watchScale.toFixed(4)})`;

        if (workHalo) {
          const haloScale = 0.92 + Math.sin(p * Math.PI) * 0.16;
          workHalo.style.transform = `translate(0, -50%) scale(${haloScale.toFixed(3)})`;
          workHalo.style.opacity = (0.55 + Math.sin(p * Math.PI) * 0.45).toFixed(3);
        }

        // Modulate needle video speed smoothly with scroll momentum (no seek stutter)
        if (workVideo && !workVideo.paused) {
          const targetRate = clamp(1 + smoothVelocity * 1.1, 1, 2.1);
          if (Math.abs(workVideo.playbackRate - targetRate) > 0.05) {
            workVideo.playbackRate = targetRate;
          }
        }

        const activeBeatIdx = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
        workBeats.forEach((beat, idx) => {
          if (beat) beat.classList.toggle('is-active', idx === activeBeatIdx);
        });
        workDots.forEach((dot, idx) => {
          if (dot) dot.classList.toggle('active', idx === activeBeatIdx);
        });
      }

      // --- SECTION 3 (REMAIN) SUBTLE SHOWCASE ZOOM ---
      if (remainSection && showcaseImage) {
        const rect = remainSection.getBoundingClientRect();
        const imgProgress = clamp((viewportH - rect.top) / (viewportH * 1.3), 0, 1);
        const imgScale = 0.96 + imgProgress * 0.05;
        showcaseImage.style.transform = `scale(${imgScale.toFixed(4)})`;
      }
    } else {
      workBeats.forEach((beat, idx) => {
        if (beat) beat.classList.toggle('is-active', idx === 0);
      });
    }

    requestAnimationFrame(updateMotionFlow);
  }

  requestAnimationFrame(updateMotionFlow);
})();

