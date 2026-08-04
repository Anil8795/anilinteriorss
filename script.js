(function () {
  'use strict';

  // Sticky nav solidifies on scroll
  try {
    var nav = document.getElementById('siteNav');
    var toggle = document.getElementById('navToggle');

    if (nav) {
      var SCROLL_THRESHOLD = 24;
      var onScroll = function () {
        if (window.scrollY > SCROLL_THRESHOLD) {
          nav.classList.add('is-scrolled');
        } else {
          nav.classList.remove('is-scrolled');
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });

      if (toggle) {
        toggle.addEventListener('click', function () {
          var isOpen = nav.classList.toggle('is-open');
          toggle.setAttribute('aria-expanded', String(isOpen));
          toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
          document.body.classList.toggle('nav-scroll-lock', isOpen);
        });

        document.querySelectorAll('.nav-links-mobile .nav-link').forEach(function (link) {
          link.addEventListener('click', function () {
            nav.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('nav-scroll-lock');
          });
        });
      }
    }
  } catch (err) {
    console.error('Nav init failed:', err);
  }

  // Fade the hero video in once it actually has playable data,
  // so the CSS gradient fallback is what most users see first.
  try {
    var video = document.querySelector('.hero-video');
    if (video) {
      var reveal = function () { video.classList.add('is-loaded'); };
      if (video.readyState >= 3) {
        reveal();
      } else {
        video.addEventListener('loadeddata', reveal, { once: true });
      }
      video.addEventListener('error', function () {
        // No source found or unsupported, the CSS fallback background stays visible.
        video.style.display = 'none';
      });
    }
  } catch (err) {
    console.error('Hero video init failed:', err);
  }

  // Projects: horizontal scroller (one project per view)
  try {
    var scroller = document.getElementById('projectsScroller');
    var prevBtn = document.getElementById('projPrev');
    var nextBtn = document.getElementById('projNext');
    var dotsWrap = document.getElementById('projDots');

    if (scroller && dotsWrap) {
      var slides = Array.prototype.slice.call(scroller.children);

      slides.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.className = 'proj-dot';
        dot.setAttribute('aria-label', 'Go to project ' + (i + 1));
        dot.addEventListener('click', function () { goToSlide(i); });
        dotsWrap.appendChild(dot);
      });
      var dots = Array.prototype.slice.call(dotsWrap.children);

      function currentIndex() {
        var scrollCenter = scroller.scrollLeft + scroller.clientWidth / 2;
        var closest = 0;
        var closestDist = Infinity;
        slides.forEach(function (slide, i) {
          var center = slide.offsetLeft + slide.clientWidth / 2;
          var dist = Math.abs(center - scrollCenter);
          if (dist < closestDist) { closestDist = dist; closest = i; }
        });
        return closest;
      }

      function updateActive() {
        var idx = currentIndex();
        dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
        if (prevBtn) prevBtn.disabled = idx === 0;
        if (nextBtn) nextBtn.disabled = idx === slides.length - 1;
      }

      function goToSlide(i) {
        var clamped = Math.max(0, Math.min(slides.length - 1, i));
        scroller.scrollTo({ left: slides[clamped].offsetLeft, behavior: 'smooth' });
      }

      var scrollRaf = null;
      scroller.addEventListener('scroll', function () {
        if (scrollRaf) return;
        scrollRaf = requestAnimationFrame(function () { updateActive(); scrollRaf = null; });
      }, { passive: true });

      if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(currentIndex() - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(currentIndex() + 1); });

      // Let a plain vertical mouse-wheel gesture drive the horizontal scroller
      // (touch/trackpad swipes already work natively).
      scroller.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          scroller.scrollLeft += e.deltaY;
        }
      }, { passive: false });

      updateActive();
    }
  } catch (err) {
    console.error('Projects scroller init failed:', err);
  }

  // Each project card's own image gallery: one image visible at a time,
  // with an independent index per card so switching one never affects another.
  try {
    document.querySelectorAll('.project-gallery').forEach(function (gallery) {
      var slides = Array.prototype.slice.call(gallery.querySelectorAll('.gallery-slide'));
      if (slides.length < 2) return; // single image: no arrows/counter needed

      var galPrev = gallery.querySelector('.gallery-arrow.prev');
      var galNext = gallery.querySelector('.gallery-arrow.next');
      var counter = gallery.querySelector('.gallery-counter');
      var index = slides.findIndex(function (s) { return s.classList.contains('is-active'); });
      if (index < 0) index = 0;

      function render() {
        slides.forEach(function (slide, i) { slide.classList.toggle('is-active', i === index); });
        if (galPrev) galPrev.disabled = index === 0;
        if (galNext) galNext.disabled = index === slides.length - 1;
        if (counter) counter.textContent = (index + 1) + ' / ' + slides.length;
      }

      if (galPrev) {
        galPrev.addEventListener('click', function (e) {
          e.preventDefault();
          if (index === 0) return;
          index -= 1;
          render();
        });
      }
      if (galNext) {
        galNext.addEventListener('click', function (e) {
          e.preventDefault();
          if (index === slides.length - 1) return;
          index += 1;
          render();
        });
      }

      render();
    });
  } catch (err) {
    console.error('Project gallery init failed:', err);
  }
})();
