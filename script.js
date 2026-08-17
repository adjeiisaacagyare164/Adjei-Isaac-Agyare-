// Portfolio Interactive Scripts
// Isaac Agyare Adjei — Front-End Developer & Educator

// Set .js class immediately on document element if user hasn't requested reduced motion
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
}

function initPortfolio() {
  // Typewriter effect on the hero name, respecting reduced-motion preference.
  (function () {
    var el = document.getElementById('typed-name');
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !el) return;

    var full = "Isaac Agyare Adjei";
    var cursor = el.querySelector('.cursor');
    
    // Clear and create text node with cursor following
    el.textContent = '';
    var textNode = document.createTextNode('');
    el.appendChild(textNode);
    if (cursor) {
      el.appendChild(cursor);
    }
    
    var i = 0;
    function type() {
      if (i <= full.length) {
        textNode.nodeValue = full.slice(0, i);
        i++;
        setTimeout(type, 55);
      }
    }
    type();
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
