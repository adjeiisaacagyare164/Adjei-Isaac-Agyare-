// Portfolio Interactive Scripts
// Isaac Agyare Adjei — Front-End Developer & Educator

// Set .js class immediately on document element if user hasn't requested reduced motion
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
}

function initPortfolio() {
  // Keep the full navigation available in a compact menu on smaller screens.
  (function () {
    var root = document.documentElement;
    var nav = document.querySelector('nav');
    var menuToggle = document.querySelector('.nav-menu-toggle');
    var links = document.querySelector('.nav-links');
    if (!nav || !menuToggle || !links) return;

    var mobileNav = window.matchMedia('(max-width: 760px)');
    root.classList.add('nav-enhanced');
    menuToggle.hidden = false;

    function setMenuOpen(isOpen, returnFocus) {
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      menuToggle.setAttribute('title', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      links.classList.toggle('is-open', isOpen);
      if (returnFocus) menuToggle.focus();
    }

    menuToggle.addEventListener('click', function () {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    links.addEventListener('click', function (event) {
      if (mobileNav.matches && event.target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('click', function (event) {
      if (mobileNav.matches && !nav.contains(event.target) &&
          menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false, true);
      }
    });

    function handleViewportChange(event) {
      if (!event.matches) setMenuOpen(false);
    }

    if (mobileNav.addEventListener) {
      mobileNav.addEventListener('change', handleViewportChange);
    } else if (mobileNav.addListener) {
      mobileNav.addListener(handleViewportChange);
    }
  })();

  // Use the saved preference when available; otherwise CSS follows the system theme.
  (function () {
    var root = document.documentElement;
    var toggle = document.querySelector('.theme-toggle');
    var icon = toggle && toggle.querySelector('.theme-icon');
    if (!toggle || !icon) return;

    var savedTheme = null;
    try {
      savedTheme = window.localStorage.getItem('portfolio-theme');
    } catch (error) {
      console.warn('Theme preference could not be read from local storage.', error);
    }

    if (savedTheme === 'light' || savedTheme === 'dark') {
      root.setAttribute('data-theme', savedTheme);
    }

    function currentTheme() {
      if (root.getAttribute('data-theme')) {
        return root.getAttribute('data-theme');
      }
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }

    function updateToggle(theme) {
      var nextTheme = theme === 'dark' ? 'light' : 'dark';
      toggle.setAttribute('aria-label', 'Switch to ' + nextTheme + ' mode');
      toggle.setAttribute('title', 'Switch to ' + nextTheme + ' mode');
      icon.textContent = '';
    }

    updateToggle(currentTheme());

    toggle.addEventListener('click', function () {
      var nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', nextTheme);
      updateToggle(nextTheme);

      try {
        window.localStorage.setItem('portfolio-theme', nextTheme);
      } catch (error) {
        console.warn('Theme preference could not be saved to local storage.', error);
      }
    });
  })();

  // Keep the project carousel manual so visitors can move at their own pace.
  (function () {
    var carousel = document.querySelector('.project-carousel');
    if (!carousel) return;

    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.project-slide'));
    var projectButtons = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-project-button'));
    var status = carousel.querySelector('.carousel-status');
    var previous = carousel.querySelector('.carousel-previous');
    var next = carousel.querySelector('.carousel-next');
    if (!slides.length || slides.length !== projectButtons.length || !status || !previous || !next) return;

    var activeIndex = slides.findIndex(function (slide) {
      return !slide.hidden;
    });

    if (activeIndex < 0) activeIndex = 0;

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.hidden = slideIndex !== activeIndex;
        slide.setAttribute('aria-label', (slideIndex + 1) + ' of ' + slides.length);
        projectButtons[slideIndex].setAttribute('aria-current', slideIndex === activeIndex ? 'true' : 'false');
      });

      status.textContent = 'Project ' + (activeIndex + 1) + ' of ' + slides.length;

      var selectedButton = projectButtons[activeIndex];
      var selector = carousel.querySelector('.carousel-projects');
      if (selector) {
        var buttonRect = selectedButton.getBoundingClientRect();
        var selectorRect = selector.getBoundingClientRect();
        var targetScrollLeft = selector.scrollLeft + buttonRect.left - selectorRect.left -
          (selector.clientWidth - buttonRect.width) / 2;
        var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        selector.scrollTo({
          left: Math.max(0, targetScrollLeft),
          behavior: reducedMotion ? 'auto' : 'smooth'
        });
      }
    }

    previous.addEventListener('click', function () {
      showSlide(activeIndex - 1);
    });

    next.addEventListener('click', function () {
      showSlide(activeIndex + 1);
    });

    projectButtons.forEach(function (button, index) {
      button.addEventListener('click', function () {
        showSlide(index);
      });
    });

    var touchStart = null;
    carousel.addEventListener('touchstart', function (event) {
      touchStart = {
        x: event.changedTouches[0].clientX,
        y: event.changedTouches[0].clientY
      };
    }, { passive: true });

    carousel.addEventListener('touchend', function (event) {
      if (!touchStart) return;

      var swipeDistance = event.changedTouches[0].clientX - touchStart.x;
      var verticalDistance = event.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(swipeDistance) < 50 || Math.abs(swipeDistance) <= Math.abs(verticalDistance)) return;
      showSlide(activeIndex + (swipeDistance < 0 ? 1 : -1));
    }, { passive: true });

    carousel.addEventListener('touchcancel', function () {
      touchStart = null;
    }, { passive: true });

    showSlide(activeIndex);
  })();

  // Scroll-triggered pop-in reveal.
  (function () {
    if (!document.documentElement.classList.contains('js')) return;
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) {
      io.observe(el);
    });
  })();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}
