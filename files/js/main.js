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

  // 3. Hero Video Autoplay & Rendering Assurance
  const heroVideo = document.getElementById('heroVideo') || document.querySelector('.hero-bg-video') || document.querySelector('.hero-video');
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.controls = false;

    const playVideo = () => {
      const playPromise = heroVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          // Autoplay was prevented by browser policy (e.g. low power mode), awaiting first user interaction
          console.warn('Hero video autoplay deferred by browser policy:', error);
        });
      }
    };

    // Ensure video is loaded and attempt playback
    if (heroVideo.readyState >= 2) {
      playVideo();
    } else {
      heroVideo.addEventListener('loadeddata', playVideo, { once: true });
    }

    // Fallback: If mobile browser pauses video waiting for first user touch
    const onFirstInteraction = () => {
      if (heroVideo.paused) {
        playVideo();
      }
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('click', onFirstInteraction);
    };
    window.addEventListener('touchstart', onFirstInteraction, { passive: true, once: true });
    window.addEventListener('click', onFirstInteraction, { passive: true, once: true });
  }

  // 4. Contact Form Handling with PHP Backend
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccessMessage');
  const formSuccessText = document.getElementById('formSuccessText');
  const formError = document.getElementById('formErrorMessage');
  const formErrorText = document.getElementById('formErrorText');
  const submitBtn = document.getElementById('submitBtn');

  // Check URL params for direct non-AJAX redirect success
  if (window.location.search.includes('status=success') && formSuccess && contactForm) {
    contactForm.style.display = 'none';
    formSuccess.style.display = 'block';
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      if (formError) formError.style.display = 'none';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const formData = new FormData(contactForm);
      formData.append('ajax', 'true');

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
