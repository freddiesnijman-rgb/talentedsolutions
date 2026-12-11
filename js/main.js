/**
 * Talented Solutions — Main JavaScript
 * Handles mobile hamburger navigation, scroll-to-top button, video autoplay fallback, and interactive form feedback.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Hamburger Navigation
  const hamburger = document.getElementById('hamburgerBtn');
  const navDrawer = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('mobileNavBackdrop');
  const mobileLinks = document.querySelectorAll('.mobile-navlink, .mobile-drawer-cta');

  function openMenu() {
    if (!hamburger || !navDrawer || !backdrop) return;
    hamburger.classList.add('is-active');
    hamburger.setAttribute('aria-expanded', 'true');
    navDrawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    if (!hamburger || !navDrawer || !backdrop) return;
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', 'false');
    navDrawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = hamburger.classList.contains('is-active');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeMenu);
  }

  const drawerCloseBtn = document.getElementById('mobileDrawerClose');
  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', closeMenu);
  }

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navDrawer && navDrawer.classList.contains('is-open')) {
      closeMenu();
    }
  });

  // 2. Scroll to Top Button (Bottom-Left)
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 240) {
        scrollTopBtn.classList.add('is-visible');
      } else {
        scrollTopBtn.classList.remove('is-visible');
      }
    }, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 3. Hero Video Autoplay, Reduced Motion & Pause/Play Control
  const heroVideo = document.getElementById('heroVideo') || document.querySelector('.hero-bg-video') || document.querySelector('.hero-video');
  const heroVideoToggle = document.getElementById('heroVideoToggle');
  if (heroVideo) {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.controls = false;

    const updateToggleLabel = () => {
      if (heroVideoToggle) {
        heroVideoToggle.textContent = heroVideo.paused ? 'Play video' : 'Pause video';
      }
    };

    const playVideo = () => {
      const playPromise = heroVideo.play();
      if (playPromise !== undefined) {
        playPromise.then(updateToggleLabel).catch(error => {
          console.warn('Hero video autoplay deferred by browser policy:', error);
          updateToggleLabel();
        });
      }
    };

    if (prefersReducedMotion) {
      heroVideo.pause();
      updateToggleLabel();
    } else if (heroVideo.readyState >= 2) {
      playVideo();
    } else {
      heroVideo.addEventListener('loadeddata', playVideo, { once: true });
    }

    if (heroVideoToggle) {
      heroVideoToggle.addEventListener('click', () => {
        if (heroVideo.paused) {
          playVideo();
        } else {
          heroVideo.pause();
          updateToggleLabel();
        }
      });
    }

    heroVideo.addEventListener('play', updateToggleLabel);
    heroVideo.addEventListener('pause', updateToggleLabel);
  }

  // 4. Contact Form Validation (:user-invalid ARIA sync) & PHP Backend Handling
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccessMessage');
  const formSuccessText = document.getElementById('formSuccessText');
  const formError = document.getElementById('formErrorMessage');
  const formErrorText = document.getElementById('formErrorText');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    const supportsUserInvalid = window.CSS && CSS.supports && CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announceError = (el) => {
      const errorEl = el.dataset.error && document.getElementById(el.dataset.error);
      if (!errorEl) return;
      const label = el.labels && el.labels[0] ? `${el.labels[0].textContent.trim()}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + errorEl.textContent.replace(/\s+/g, ' ').trim();
      }, 500);
    };

    const syncAria = (el, announce = false) => {
      if (!el || !el.matches || !el.matches('input:not([type="hidden"]):not([name="company_url"]):not([name="website"]):not([name="_gotcha"]), select, textarea')) return;
      let isInvalid = false;
      if (supportsUserInvalid) {
        isInvalid = el.matches(':user-invalid');
      } else {
        const st = dirtyState.get(el);
        isInvalid = !!(st && st.hasBlurred && st.hasInteracted && !el.validity.valid);
        if (st && st.hasBlurred && st.hasInteracted) {
          el.classList.toggle('user-invalid-fallback', isInvalid);
          el.classList.toggle('user-valid-fallback', !isInvalid);
        }
      }
      if (isInvalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    contactForm.querySelectorAll('input:not([type="hidden"]):not([name="company_url"]):not([name="website"]):not([name="_gotcha"]), select, textarea').forEach(el => syncAria(el));

    contactForm.addEventListener('blur', (e) => {
      if (!supportsUserInvalid) {
        const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        st.hasBlurred = true;
        dirtyState.set(e.target, st);
      }
      syncAria(e.target, true);
    }, true);

    contactForm.addEventListener('input', (e) => {
      if (!supportsUserInvalid) {
        const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(e.target, st);
      }
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });

    contactForm.addEventListener('invalid', (e) => {
      if (!supportsUserInvalid) {
        dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
      }
      announced.add(e.target);
      syncAria(e.target);
    }, true);

    contactForm.addEventListener('reset', () => {
      setTimeout(() => {
        [...contactForm.elements].forEach(el => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    }, true);
  }

  // Check URL params for direct non-AJAX redirect success
  if (window.location.search.includes('status=success') && formSuccess && contactForm) {
    contactForm.style.display = 'none';
    formSuccess.style.display = 'block';
  }

  if (contactForm) {
    const MIN_SUBMIT_MS = 2500;
    const formRenderTime = Date.now();
    const formRenderedAtInput = document.getElementById('formRenderedAt');
    const formTokenInput = document.getElementById('formToken');

    if (formRenderedAtInput) {
      formRenderedAtInput.value = String(formRenderTime);
    }

    // Fetch server-signed form render token for tamper-proof server-side timing check
    const formAction = contactForm.getAttribute('action') || 'contact.php';
    const initUrl = formAction + (formAction.includes('?') ? '&' : '?') + 'init=1';
    fetch(initUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json'
      }
    })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && data.token && formTokenInput) {
          formTokenInput.value = data.token;
        }
      })
      .catch(() => {
        // Non-fatal in static local previews without PHP
      });

    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      const elapsedMs = Date.now() - formRenderTime;
      if (elapsedMs < MIN_SUBMIT_MS) {
        if (formError) {
          if (formErrorText) {
            formErrorText.textContent = 'Please take a moment to complete the form before submitting.';
          }
          formError.style.display = 'block';
        }
        return;
      }

      if (formError) formError.style.display = 'none';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const formData = new FormData(contactForm);
      formData.append('ajax', 'true');
      formData.append('_elapsed_ms', String(elapsedMs));

      fetch(contactForm.action || 'contact.php', {
        method: 'POST',
        body: formData,
        headers: {
          'X-Requested-With': 'XMLHttpRequest'
        }
      })
      .then(response => {
        return response.json().then(data => ({
          status: response.status,
          ok: response.ok,
          data: data
        })).catch(() => ({
          status: response.status,
          ok: response.ok,
          data: { success: response.ok, message: 'Message processed.' }
        }));
      })
      .then(result => {
        if (result.ok && result.data && result.data.success) {
          contactForm.style.display = 'none';
          if (formSuccess) {
            if (result.data.message && formSuccessText) {
              formSuccessText.textContent = result.data.message;
            }
            formSuccess.style.display = 'block';
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else {
          throw new Error(result.data && result.data.message ? result.data.message : 'Could not send message.');
        }
      })
      .catch(error => {
        console.error('Contact form submission error:', error);
        if (formError) {
          if (formErrorText) {
            formErrorText.textContent = error.message || 'There was an issue sending your message. Please email Info@talented-solutions.co.uk directly.';
          }
          formError.style.display = 'block';
        } else {
          alert('Submission error: ' + error.message);
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send message';
        }
      });
    });
  }

  // 5. Chatbot Widget Loader (Bottom-Right Corner • Text-Only)
  if (!document.getElementById('chatbotLauncher') && !document.querySelector('script[src*="chatbot.js"]')) {
    const cbScript = document.createElement('script');
    const pathPrefix = window.location.pathname.includes('/files/') ? '../' : '';
    cbScript.src = pathPrefix + 'js/chatbot.js';
    cbScript.defer = true;
    document.body.appendChild(cbScript);
  }
});
