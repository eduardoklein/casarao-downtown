/* ============================================================================
   CASARÃO DOWNTOWN — INTERAÇÕES LEVES (VANILLA JS)
   1. Confirmação de idade 18+ com memória durante a visita (sessionStorage)
   2. Menu mobile (hambúrguer) e destaque do link ativo
   3. Animação de entrada ao rolar a página (IntersectionObserver)
   4. Controles da galeria do Casarão no mobile
   5. Aviso discreto para links ainda em modo placeholder
============================================================================ */

document.documentElement.classList.add('js-ready');

(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     0. UTILITÁRIO DE FOCUS TRAP (ACESSIBILIDADE DE TECLADO EM MODAIS)
  -------------------------------------------------------------------------- */
  const trapFocusInContainer = (container, event) => {
    if (event.key !== 'Tab' || !container || container.hidden) return;
    const focusables = Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null && !el.closest('[hidden]'));

    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  /* --------------------------------------------------------------------------
     1. MODAL DE CONFIRMAÇÃO DE IDADE (18+)
  -------------------------------------------------------------------------- */
  const AGE_STORAGE_KEY = 'casarao_downtown_18plus';
  const ageModal = document.getElementById('age-modal');
  const ageQuestion = document.getElementById('age-modal-question');
  const ageDenied = document.getElementById('age-modal-denied');
  const btnYes = document.getElementById('age-confirm-yes');
  const btnNo = document.getElementById('age-confirm-no');
  const btnRetry = document.getElementById('age-retry');

  const getAgeConfirmed = () => {
    try {
      return window.sessionStorage.getItem(AGE_STORAGE_KEY) === 'confirmed';
    } catch {
      return false;
    }
  };

  const setAgeConfirmed = () => {
    try {
      window.sessionStorage.setItem(AGE_STORAGE_KEY, 'confirmed');
    } catch {
      // Ignora erro caso sessionStorage esteja restrito no navegador
    }
  };

  const openAgeModal = () => {
    if (!ageModal) return;
    ageModal.hidden = false;
    document.body.classList.add('modal-open');
    if (btnYes) btnYes.focus();
  };

  const closeAgeModal = () => {
    if (!ageModal) return;
    ageModal.hidden = true;
    document.body.classList.remove('modal-open');
  };

  if (ageModal && !getAgeConfirmed()) {
    openAgeModal();
  }

  if (btnYes) {
    btnYes.addEventListener('click', () => {
      setAgeConfirmed();
      closeAgeModal();
    });
  }

  if (btnNo && ageQuestion && ageDenied) {
    btnNo.addEventListener('click', () => {
      ageQuestion.hidden = true;
      ageDenied.hidden = false;
      if (btnRetry) btnRetry.focus();
    });
  }

  if (btnRetry && ageQuestion && ageDenied) {
    btnRetry.addEventListener('click', () => {
      ageDenied.hidden = true;
      ageQuestion.hidden = false;
      if (btnYes) btnYes.focus();
    });
  }

  if (ageModal) {
    document.addEventListener('keydown', (event) => {
      if (!ageModal.hidden) {
        trapFocusInContainer(ageModal, event);
      }
    });
  }

  /* --------------------------------------------------------------------------
     2. MENU MOBILE (HAMBÚRGUER) E LINK ATIVO
  -------------------------------------------------------------------------- */
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  let drawerTrigger = null;

  const setDrawerOpen = (isOpen, restoreFocus = false) => {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    mobileDrawer.hidden = !isOpen;
    if (!isOpen && restoreFocus && drawerTrigger instanceof HTMLElement) {
      drawerTrigger.focus();
      drawerTrigger = null;
    }
  };

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (!currentlyOpen) {
        drawerTrigger = document.activeElement;
      }
      setDrawerOpen(!currentlyOpen, currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('click', (event) => {
      const target = event.target;
      if (
        !mobileDrawer.hidden &&
        target instanceof Node &&
        !mobileDrawer.contains(target) &&
        !navToggle.contains(target)
      ) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false, true);
      }
    });
  }

  // Destaque do link ativo no menu conforme rolagem
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link, .mobile-drawer__link'));
  const observedSections = Array.from(document.querySelectorAll('main > section[id]'));

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-40% 0px -52% 0px' }
    );

    observedSections.forEach((section) => activeObserver.observe(section));
  }

  /* --------------------------------------------------------------------------
     3. ANIMAÇÕES DE ENTRADA AO ROLAR (REVEAL)
  -------------------------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     4. CARROSSÉIS MOBILE (GALERIA DO CASARÃO E VÍDEOS)
  -------------------------------------------------------------------------- */
  const initHorizontalCarousel = (track, prevBtn, nextBtn, dotsContainer, itemLabel) => {
    if (!track || !prevBtn || !nextBtn || !dotsContainer) return;
    const slides = Array.from(track.children);

    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gallery-dot' + (index === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Ir para ${itemLabel} ${index + 1}`);
      dot.addEventListener('click', () => {
        const targetSlide = slides[index];
        if (targetSlide) {
          track.scrollTo({ left: targetSlide.offsetLeft, behavior: 'smooth' });
        }
      });
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.children);

    const updateActiveDot = () => {
      if (slides.length === 0) return;
      const scrollCenter = track.scrollLeft + track.clientWidth * 0.35;
      let activeIndex = 0;
      slides.forEach((slide, index) => {
        if (slide.offsetLeft <= scrollCenter) {
          activeIndex = index;
        }
      });
      dots.forEach((dot, index) => {
        dot.classList.toggle('is-active', index === activeIndex);
      });
    };

    const scrollBySlide = (direction) => {
      const firstSlide = slides[0];
      const step = firstSlide ? firstSlide.getBoundingClientRect().width + 16 : 280;
      track.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    prevBtn.addEventListener('click', () => scrollBySlide(-1));
    nextBtn.addEventListener('click', () => scrollBySlide(1));
    track.addEventListener('scroll', updateActiveDot, { passive: true });
  };

  initHorizontalCarousel(
    document.getElementById('casarao-gallery'),
    document.getElementById('gallery-prev'),
    document.getElementById('gallery-next'),
    document.getElementById('gallery-dots'),
    'foto'
  );

  initHorizontalCarousel(
    document.getElementById('videos-carousel'),
    document.getElementById('videos-prev'),
    document.getElementById('videos-next'),
    document.getElementById('videos-dots'),
    'vídeo'
  );

  // Auto-pausa entre todos os vídeos da página para evitar áudio duplicado
  const allVideos = Array.from(document.querySelectorAll('video'));
  allVideos.forEach((video) => {
    video.addEventListener('play', () => {
      allVideos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
     5. LIGHTBOX DA GALERIA DO CASARÃO
  -------------------------------------------------------------------------- */
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const galleryItems = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  let activeLightboxIndex = 0;
  let lightboxTrigger = null;

  const renderLightbox = (index) => {
    if (!lightbox || !lightboxImg || galleryItems.length === 0) return;
    activeLightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeLightboxIndex];
    const src = item.getAttribute('data-lightbox-src') || '';
    const alt = item.getAttribute('data-lightbox-alt') || '';
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    if (lightboxCaption) lightboxCaption.textContent = alt;
  };

  const openLightbox = (index, trigger) => {
    if (!lightbox) return;
    lightboxTrigger = trigger || document.activeElement;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lightboxTrigger instanceof HTMLElement) {
      lightboxTrigger.focus();
      lightboxTrigger = null;
    }
  };

  if (lightbox && galleryItems.length > 0) {
    galleryItems.forEach((btn, idx) => {
      btn.addEventListener('click', () => openLightbox(idx, btn));
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => renderLightbox(activeLightboxIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => renderLightbox(activeLightboxIndex + 1));

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderLightbox(activeLightboxIndex - 1);
      if (event.key === 'ArrowRight') renderLightbox(activeLightboxIndex + 1);
      trapFocusInContainer(lightbox, event);
    });
  }

  /* --------------------------------------------------------------------------
     7. FILTRO INTERATIVO POR DIA DO LINE-UP
  -------------------------------------------------------------------------- */
  const lineupGrid = document.getElementById('lineup-grid');
  const lineupFilterButtons = Array.from(document.querySelectorAll('[data-lineup-filter]'));
  const lineupDays = Array.from(document.querySelectorAll('#lineup-grid [data-day]'));

  if (lineupGrid && lineupFilterButtons.length > 0 && lineupDays.length > 0) {
    lineupFilterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenDay = btn.getAttribute('data-lineup-filter') || 'all';
        lineupFilterButtons.forEach((item) => {
          item.setAttribute('aria-pressed', String(item === btn));
        });
        lineupDays.forEach((dayCard) => {
          const dayKey = dayCard.getAttribute('data-day');
          const shouldHide = chosenDay !== 'all' && dayKey !== chosenDay;
          dayCard.hidden = shouldHide;
          dayCard.classList.remove('is-filtering-in');
          if (!shouldHide && !prefersReducedMotion) {
            void dayCard.offsetWidth;
            dayCard.classList.add('is-filtering-in');
          }
        });
        lineupGrid.classList.toggle('is-filtered', chosenDay !== 'all');
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. FEEDBACK DISCRETO PARA LINKS PLACEHOLDER (PAUSA EM ABA OCULTA)
  -------------------------------------------------------------------------- */
  const toast = document.getElementById('placeholder-toast');
  let toastTimer = null;
  let toastRemaining = 3200;
  let toastStartedAt = 0;

  const hideToast = () => {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toastTimer = null;
    toast.hidden = true;
  };

  const startToastTimer = (duration) => {
    window.clearTimeout(toastTimer);
    toastStartedAt = Date.now();
    toastRemaining = duration;
    toastTimer = window.setTimeout(hideToast, duration);
  };

  const pauseToastTimer = () => {
    if (!toast || toast.hidden || !toastTimer) return;
    window.clearTimeout(toastTimer);
    toastTimer = null;
    toastRemaining = Math.max(400, toastRemaining - (Date.now() - toastStartedAt));
  };

  const resumeToastTimer = () => {
    if (!toast || toast.hidden || toastTimer) return;
    startToastTimer(toastRemaining);
  };

  if (toast) {
    toast.addEventListener('mouseenter', pauseToastTimer);
    toast.addEventListener('mouseleave', resumeToastTimer);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseToastTimer();
      } else {
        resumeToastTimer();
      }
    });
  }

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    startToastTimer(3200);
  };

  document.querySelectorAll('[data-placeholder-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        event.preventDefault();
        const label = link.getAttribute('data-placeholder-link') || 'Link';
        showToast(`${label}: espaço reservado. Substitua pelo link oficial quando estiver disponível.`);
      }
    });
  });

  /* --------------------------------------------------------------------------
     9. CONTAGEM ANIMADA PARA NÚMEROS DE DESTAQUE (30 ANOS / 200 METROS)
  -------------------------------------------------------------------------- */
  const countNodes = Array.from(document.querySelectorAll('[data-count-target]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window && countNodes.length > 0) {
    const animateCount = (el) => {
      const target = Number(el.getAttribute('data-count-target'));
      const suffix = el.getAttribute('data-count-suffix') || '';
      if (!Number.isFinite(target) || target <= 0) return;

      const duration = 750;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };

      window.requestAnimationFrame(step);
    };

    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    countNodes.forEach((node) => countObserver.observe(node));
  }

  /* --------------------------------------------------------------------------
     10. CONFETES VOANDO NO FUNDO DA CAPA (CANVAS LEVE COM PAUSA AUTOMÁTICA)
  -------------------------------------------------------------------------- */
  const heroSection = document.getElementById('topo');
  const heroCanvas = document.getElementById('hero-confetti');

  if (!prefersReducedMotion && heroSection && heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    if (ctx) {
      const COLORS = ['#FFD000', '#FF244C', '#00D084', '#38BDF8', '#FF8A00', '#FDE047'];
      const SHAPES = ['rect', 'circle', 'diamond'];
      let width = 0;
      let height = 0;
      let particles = [];
      let rafId = null;
      let heroVisible = true;
      let lastFrameTime = 0;
      let resizeTimer = null;

      const createParticle = (startRandomY) => {
        const size = 5 + Math.random() * 5.5;
        return {
          x: Math.random() * Math.max(width, 320),
          y: startRandomY ? Math.random() * Math.max(height, 480) : -16 - Math.random() * 60,
          size,
          vy: 24 + Math.random() * 34,
          vx: -10 + Math.random() * 20,
          swayAmp: 12 + Math.random() * 18,
          swaySpeed: 0.9 + Math.random() * 1.1,
          swayPhase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (-1.4 + Math.random() * 2.8),
          tiltPhase: Math.random() * Math.PI * 2,
          tiltSpeed: 2.2 + Math.random() * 2.4,
          alpha: 0.38 + Math.random() * 0.4,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          shape: SHAPES[Math.floor(Math.random() * SHAPES.length)]
        };
      };

      const syncCanvasSize = () => {
        const rect = heroSection.getBoundingClientRect();
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroCanvas.width = Math.round(width * dpr);
        heroCanvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = window.innerWidth >= 640 ? 38 : 22;
        if (particles.length !== targetCount) {
          particles = Array.from({ length: targetCount }, () => createParticle(true));
        }
      };

      const drawFrame = (now) => {
        if (!heroVisible || document.hidden) {
          rafId = null;
          return;
        }
        const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
        lastFrameTime = now;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.y += p.vy * dt;
          p.swayPhase += p.swaySpeed * dt;
          p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
          p.rot += p.rotSpeed * dt;
          p.tiltPhase += p.tiltSpeed * dt;

          if (p.y > height + 24) {
            particles[i] = createParticle(false);
            continue;
          }
          if (p.x < -20) p.x = width + 16;
          if (p.x > width + 20) p.x = -16;

          const spinY = Math.cos(p.tiltPhase);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.abs(spinY) < 0.2 ? 0.2 : spinY);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;

          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 'diamond') {
            const half = p.size * 0.55;
            ctx.beginPath();
            ctx.moveTo(0, -half);
            ctx.lineTo(half, 0);
            ctx.lineTo(0, half);
            ctx.lineTo(-half, 0);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillRect(-p.size * 0.55, -p.size * 0.32, p.size * 1.1, p.size * 0.64);
          }

          ctx.restore();
        }

        rafId = window.requestAnimationFrame(drawFrame);
      };

      const startLoop = () => {
        if (rafId === null && heroVisible && !document.hidden) {
          lastFrameTime = 0;
          rafId = window.requestAnimationFrame(drawFrame);
        }
      };

      const stopLoop = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      syncCanvasSize();
      startLoop();

      if ('ResizeObserver' in window) {
        const heroResizeObserver = new ResizeObserver(() => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(syncCanvasSize, 120);
        });
        heroResizeObserver.observe(heroSection);
      } else {
        window.addEventListener('resize', () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(syncCanvasSize, 120);
        });
      }

      if ('IntersectionObserver' in window) {
        const heroVisibilityObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              heroVisible = entry.isIntersecting;
              if (heroVisible) startLoop();
              else stopLoop();
            });
          },
          { threshold: 0.05 }
        );
        heroVisibilityObserver.observe(heroSection);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else startLoop();
      });
    }
  }
})();

/* ============================================================================
   PLAYER DE MÚSICA (SPOTIFY) NO CABEÇALHO
============================================================================ */
(() => {
  'use strict';
  const toggle = document.getElementById('music-toggle');
  const panel = document.getElementById('music-panel');
  if (!toggle || !panel) return;

  const frame = panel.querySelector('iframe');
  let loaded = false;

  const setOpen = (open) => {
    if (open && !loaded) {
      frame.src = frame.dataset.src;
      loaded = true;
    }
    panel.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar player de música' : 'Abrir player de música');
  };

  toggle.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (panel.classList.contains('is-open') && !panel.contains(event.target) && !toggle.contains(event.target)) {
      setOpen(false);
    }
  });
})();
