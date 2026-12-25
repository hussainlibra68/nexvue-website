/* NexVue — About page sections below the hero (about-v2) */
(function () {
  var root = document.querySelector('.av');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Split headings into masked lines (lines are marked with <br>) ---- */
  root.querySelectorAll('.av-h2[data-lines]').forEach(function (h) {
    var parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map(function (p, i) {
      return '<span class="av-line" style="--ld:' + (i * 0.12) + 's"><span>' + p.trim() + '</span></span>';
    }).join('');
  });

  /* ---- Scroll reveals ---- */
  var targets = root.querySelectorAll('.av-rv, .av-face');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---- Subtle parallax ---- */
  var px = reduce ? [] : Array.prototype.slice.call(root.querySelectorAll('[data-parallax]'));
  if (px.length) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = 'translate3d(0,' + (p * -parseFloat(el.dataset.parallax || 40)).toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---- Intro video: muted autoplay, sound only after a click ---- */
  var wrap = root.querySelector('.av-video');
  if (wrap) {
    var v = wrap.querySelector('video');
    var snd = wrap.querySelector('[data-av-sound]');
    var ply = wrap.querySelector('[data-av-play]');
    var sndLabel = snd && snd.querySelector('.av-snd-label');
    var userPaused = false;
    v.muted = true;
    var setSound = function (on) {
      v.muted = !on;
      snd.classList.toggle('is-on', on);
      snd.setAttribute('aria-pressed', on ? 'true' : 'false');
      snd.setAttribute('aria-label', on ? 'Turn video sound off' : 'Turn video sound on');
      if (sndLabel) sndLabel.textContent = on ? 'Sound on' : 'Sound off';
    };
    var setPaused = function (p) {
      ply.classList.toggle('is-paused', p);
      ply.setAttribute('aria-label', p ? 'Play video' : 'Pause video');
    };
    snd.addEventListener('click', function () {
      var on = v.muted;
      setSound(on);
      if (on && v.paused) { userPaused = false; v.play().catch(function () {}); }
    });
    ply.addEventListener('click', function () {
      if (v.paused) { userPaused = false; v.play().catch(function () {}); }
      else { userPaused = true; v.pause(); }
    });
    v.addEventListener('play', function () { setPaused(false); });
    v.addEventListener('pause', function () { setPaused(true); });
    setPaused(true);
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { if (!userPaused) v.play().catch(function () {}); }
          else if (!v.paused) { v.pause(); if (!v.muted) setSound(false); }
        });
      }, { threshold: 0.35 }).observe(wrap);
    }
  }

  /* ---- Reel modal (opened by "Explore Nexvue Intelligence") ---- */
  var modal = root.querySelector('.av-modal');
  if (modal) {
    var mv = modal.querySelector('video');
    var lastFocus = null;
    var close = function () {
      modal.classList.remove('is-open');
      mv.pause();
      document.documentElement.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    root.querySelectorAll('[data-av-reel]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        lastFocus = btn;
        if (wrap) { var iv = wrap.querySelector('video'); if (!iv.paused) iv.pause(); }
        if (!mv.getAttribute('src')) mv.setAttribute('src', mv.dataset.src);
        modal.classList.add('is-open');
        document.documentElement.style.overflow = 'hidden';
        mv.currentTime = 0;
        mv.muted = false;
        mv.play().catch(function () { mv.muted = true; mv.play().catch(function () {}); });
        modal.querySelector('.av-modal-close').focus();
      });
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    modal.querySelector('.av-modal-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) close(); });
  }

  /* ---- Lens rail arrows ---- */
  var rail = root.querySelector('.av-rail');
  root.querySelectorAll('[data-av-rail]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = rail.querySelector('.av-lens');
      var step = card ? card.getBoundingClientRect().width + 22 : 300;
      rail.scrollBy({ left: (b.dataset.avRail === 'next' ? 1 : -1) * step, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
