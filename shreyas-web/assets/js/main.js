(function () {
  gsap.registerPlugin(ScrollTrigger, Draggable);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- smooth scroll ---------- */
  var lenis;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- cursor ---------- */
  var cur = document.querySelector('.cursor');
  if (cur && matchMedia('(hover:hover)').matches) {
    var cx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' });
    var cy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { cx(e.clientX); cy(e.clientY); });
    q('a,button,.pill,.faq-item,.case').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('is-link'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('is-link'); });
    });
    q('.polaroid,.widget').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('is-drag'); cur.textContent = 'drag'; });
      el.addEventListener('mouseleave', function () { cur.classList.remove('is-drag'); cur.textContent = ''; });
    });
  }

  /* ---------- mobile menu ---------- */
  var mm = document.querySelector('.mobile-menu'), mb = document.querySelector('.menu-btn');
  if (mm && mb) {
    var open = false;
    mb.addEventListener('click', function () {
      open = !open;
      mb.textContent = open ? '✕' : '☰';
      gsap.to(mm, { clipPath: open ? 'circle(150% at calc(100% - 45px) 40px)' : 'circle(0% at calc(100% - 45px) 40px)', duration: .8, ease: 'power3.inOut' });
      if (open) gsap.from(mm.querySelectorAll('a'), { y: 60, opacity: 0, stagger: .07, delay: .25, duration: .6, ease: 'power3.out' });
      if (lenis) open ? lenis.stop() : lenis.start();
    });
  }

  /* ---------- split words ---------- */
  q('.reveal-words').forEach(function (el) {
    var nodes = Array.prototype.slice.call(el.childNodes), out = '';
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (t) {
          out += /^\s+$/.test(t) || !t ? t : '<span class="w"><i>' + t + '</i></span>';
        });
      } else { out += n.outerHTML; }
    });
    el.innerHTML = out;
    var words = q('.w>i', el);
    gsap.set(words, { yPercent: 115, rotate: 4 });
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: function () { gsap.to(words, { yPercent: 0, rotate: 0, stagger: .035, duration: .9, ease: 'power4.out' }); }
    });
  });

  /* ---------- entrance (after preloader) ---------- */
  function intro() {
    var tl = gsap.timeline();
    q('.hero-line .word>i').length && tl.to('.hero-line .word>i', { yPercent: 0, y: 0, stagger: .06, duration: 1, ease: 'power4.out' });
    q('.page-hero .line>span').length && tl.to('.page-hero .line>span', { y: 0, stagger: .12, duration: 1.1, ease: 'power4.out' });
    q('.sticker').length && tl.from('.sticker', { scale: 0, rotate: -90, stagger: .1, duration: .9, ease: 'back.out(1.8)' }, '-=.7');
    q('.hero-foot,.hero-tag').length && tl.from('.hero-foot,.hero-tag', { opacity: 0, y: 30, duration: .8, stagger: .1 }, '-=.6');
  }
  var pre = document.querySelector('.preloader');
  if (pre && !sessionStorage.getItem('sws-seen') && !reduce) {
    sessionStorage.setItem('sws-seen', '1');
    if (lenis) lenis.stop();
    var pl = gsap.timeline({ onComplete: function () { pre.remove(); if (lenis) lenis.start(); intro(); } });
    pl.to('.pl-word span', { y: 0, stagger: .1, duration: .8, ease: 'power4.out' })
      .to('.pl-bar i', { width: '100%', duration: 1, ease: 'power2.inOut' }, '-=.4')
      .to(pre, { yPercent: -100, duration: .9, ease: 'power4.inOut' }, '+=.1');
  } else { if (pre) pre.remove(); intro(); }

  /* ---------- page transition ---------- */
  var curtain = document.createElement('div');
  curtain.style.cssText = 'position:fixed;inset:0;background:#FFD93B;z-index:9997;transform:translateY(100%);pointer-events:none';
  document.body.appendChild(curtain);
  q('a[href$=".html"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href');
      if (e.metaKey || e.ctrlKey || a.target === '_blank') return;
      e.preventDefault();
      gsap.to(curtain, { y: 0, yPercent: -100, duration: .6, ease: 'power3.inOut', onComplete: function () { location.href = h; } });
    });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) gsap.set(curtain, { yPercent: 0, y: '100%' }); });

  /* ---------- hero giant text ---------- */
  var big = document.querySelector('.hero-big');
  if (big) {
    gsap.to(big, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  }
  q('.sticker').forEach(function (s, i) {
    gsap.to(s, { y: '+=' + (i % 2 ? 22 : -22), rotate: (i % 2 ? 8 : -8), duration: 2.4 + i * .3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  var hero = document.querySelector('.hero,.page-hero,.play');
  if (hero && matchMedia('(hover:hover)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var rx = (e.clientX / innerWidth - .5), ry = (e.clientY / innerHeight - .5);
      q('.sticker', hero).forEach(function (s, i) {
        gsap.to(s, { x: rx * (30 + i * 14), duration: 1, ease: 'power2.out', overwrite: 'auto' });
      });
    });
  }

  /* ---------- marquees ---------- */
  q('.marquee').forEach(function (m, i) {
    var track = m.querySelector('.marquee-track');
    track.innerHTML += track.innerHTML;
    var rev = i % 2 === 1;
    if (rev) gsap.set(track, { xPercent: -50 });
    var tween = gsap.to(track, { xPercent: rev ? 0 : -50, ease: 'none', duration: 28, repeat: -1 });
    ScrollTrigger.create({
      onUpdate: function (self) {
        var v = Math.min(Math.abs(self.getVelocity()) / 350, 6);
        gsap.to(tween, { timeScale: 1 + v, duration: .2, overwrite: true });
        gsap.to(tween, { timeScale: 1, duration: 1, delay: .2 });
      }
    });
  });

  /* ---------- stacked service cards ---------- */
  var cards = q('.s-card');
  cards.forEach(function (c, i) {
    if (i === cards.length - 1 || innerWidth < 769) return;
    gsap.to(c, {
      scale: .92, opacity: .75, ease: 'none',
      scrollTrigger: { trigger: cards[i + 1], start: 'top 90%', end: 'top 15%', scrub: true }
    });
  });
  q('.s-art svg').forEach(function (svg) {
    gsap.from(svg, { rotate: -25, scale: .6, duration: 1.2, ease: 'elastic.out(1,.6)', scrollTrigger: { trigger: svg, start: 'top 85%' } });
  });

  /* ---------- generic reveals ---------- */
  gsap.utils.toArray('.stagger-in').forEach(function (grp) {
    gsap.from(grp.children, { y: 70, opacity: 0, rotate: 2, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: grp, start: 'top 82%' } });
  });
  q('.way').forEach(function (w) {
    gsap.from(w.children, { x: -50, opacity: 0, stagger: .15, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: w, start: 'top 80%' } });
  });
  q('.pill').forEach(function (p) {});
  q('.pills').forEach(function (grp) {
    gsap.from(grp.children, { scale: .5, opacity: 0, stagger: .06, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: grp, start: 'top 85%' } });
  });
  q('.founder').forEach(function (f, i) {
    gsap.from(f, { y: 120, rotate: i ? 14 : -14, opacity: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: f, start: 'top 90%' } });
  });
  q('.cta h2').forEach(function (h) {
    gsap.from(h, { scale: .7, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  var giant = document.querySelector('.footer .giant');
  if (giant) gsap.from(giant, { yPercent: 60, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: giant, start: 'top 100%' } });

  /* counters */
  q('[data-count]').forEach(function (el) {
    var end = parseFloat(el.dataset.count), o = { v: 0 }, suf = el.dataset.suffix || '';
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () {
      gsap.to(o, { v: end, duration: 2, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v) + suf; } });
    } });
  });

  /* ---------- faq ---------- */
  q('.faq-item').forEach(function (item) {
    var a = item.querySelector('.faq-a');
    item.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      q('.faq-item.open').forEach(function (o) {
        o.classList.remove('open');
        gsap.to(o.querySelector('.faq-a'), { height: 0, duration: .5, ease: 'power3.inOut' });
      });
      if (!isOpen) {
        item.classList.add('open');
        gsap.to(a, { height: 'auto', duration: .6, ease: 'power3.out', onUpdate: function () { ScrollTrigger.refresh(); } });
      }
    });
  });

  /* ---------- case study / journal: small text circle cursor ---------- */
  q('.case').forEach(function (c) {
    gsap.from(c, { opacity: 0, y: 60, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } });
    if (!cur) return;
    c.addEventListener('mouseenter', function () { cur.textContent = c.dataset.cursor || 'View'; cur.classList.add('is-text'); });
    c.addEventListener('mouseleave', function () { cur.textContent = ''; cur.classList.remove('is-text'); });
  });

  /* ---------- playground ---------- */
  var play = document.querySelector('.play');
  if (play) {
    var items = q('.polaroid,.widget');
    items.forEach(function (el, i) {
      var r = parseFloat(el.dataset.rot || 0);
      gsap.set(el, { left: el.dataset.x + '%', top: el.dataset.y + '%', rotate: r });
      gsap.from(el, { y: -400, opacity: 0, rotate: r + 40, duration: 1.1, delay: .6 + i * .12, ease: 'bounce.out' });
    });
    Draggable.create(items, {
      type: 'x,y', bounds: play, inertia: false,
      onPress: function () { gsap.to(this.target, { scale: 1.06, rotate: 0, duration: .25, zIndex: 20 }); },
      onRelease: function () { gsap.to(this.target, { scale: 1, duration: .3, ease: 'back.out(2)' }); },
      zIndexBoost: true
    });
    q('.widget button,.widget input').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); });

    var fortunes = [
      'The next lead is already searching for you. Be easy to find.',
      'A faster website quietly beats a louder ad.',
      'Fix the page before you buy more traffic.',
      'Clear beats clever. Ship the clear version.',
      'Your best customer is one good Google review away.',
      'Small tests this week, big wins next quarter.',
      'Measure the sale, not the like.'
    ];
    var ft = document.querySelector('.fortune .txt'), fn = document.querySelector('.fortune .nums');
    function newFortune() {
      var nums = []; while (nums.length < 5) { var n = 1 + Math.floor(Math.random() * 49); if (nums.indexOf(n) < 0) nums.push(n); }
      gsap.fromTo([ft, fn], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, stagger: .08 });
      ft.textContent = fortunes[Math.floor(Math.random() * fortunes.length)];
      fn.textContent = nums.join(' · ');
    }
    newFortune();
    document.querySelector('[data-act="again"]').addEventListener('click', newFortune);
    document.querySelector('[data-act="copy"]').addEventListener('click', function (e) {
      if (navigator.clipboard) navigator.clipboard.writeText(ft.textContent + ' ' + fn.textContent);
      e.target.textContent = 'Copied'; setTimeout(function () { e.target.textContent = 'Copy'; }, 1400);
    });

    /* tiny generated lo-fi pad, no audio file needed */
    var ac, nodes = [], playing = false, vinyl = document.querySelector('.vinyl'), eq = document.querySelector('.eq'), pb = document.querySelector('[data-act="play"]');
    function startPad() {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var master = ac.createGain(); master.gain.value = 0.0; master.connect(ac.destination);
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(master);
      [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392], [164.8, 207.7, 246.9, 329.6]].forEach(function (chord, ci) {
        chord.forEach(function (f) {
          var o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(lp);
          g.gain.value = 0; o.start(); nodes.push({ o: o, g: g, ci: ci });
        });
      });
      master.gain.linearRampToValueAtTime(parseFloat(document.querySelector('.vol').value), ac.currentTime + 1.5);
      nodes.master = master;
      var step = 0;
      nodes.timer = setInterval(function () {
        nodes.forEach(function (n) { n.g.gain.cancelScheduledValues(ac.currentTime); n.g.gain.linearRampToValueAtTime(n.ci === step % 4 ? .12 : 0, ac.currentTime + 1.2); });
        step++;
      }, 2600);
      nodes.forEach(function (n) { if (n.ci === 0) n.g.gain.value = .12; });
    }
    function stopPad() {
      clearInterval(nodes.timer);
      if (nodes.master) nodes.master.gain.linearRampToValueAtTime(0, ac.currentTime + .4);
      var old = nodes.slice(); nodes.length = 0;
      setTimeout(function () { old.forEach(function (n) { n.o.stop(); }); }, 500);
    }
    pb.addEventListener('click', function () {
      playing = !playing;
      pb.textContent = playing ? 'Pause' : 'Play';
      vinyl.classList.toggle('spin', playing); eq.classList.toggle('on', playing);
      playing ? startPad() : stopPad();
    });
    document.querySelector('.vol').addEventListener('input', function (e) { if (nodes.master) nodes.master.gain.value = parseFloat(e.target.value); });

    gsap.from('.play-title', { scale: .6, opacity: 0, duration: 1.3, ease: 'power4.out', delay: .4 });
  }

  /* ---------- contact form (front-end only; connect to your PHP/mail handler) ---------- */
  var form = document.querySelector('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
      var btn = form.querySelector('button[type=submit]');
      btn.textContent = 'Sent. We will call you soon.';
      gsap.fromTo(btn, { scale: .9 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();

/* ---- testimonials + journal additions ---- */
(function () {
  var tr = document.querySelector('.testi');
  if (tr && window.innerWidth > 991 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var track = tr.querySelector('.testi-track');
    var dist = function () { return track.scrollWidth - window.innerWidth; };
    gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: tr, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.to('.t-bar i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: tr, start: 'top top', end: function () { return '+=' + dist(); }, scrub: true, invalidateOnRefresh: true } });
    gsap.utils.toArray('.t-card .qm').forEach(function (q) {
      gsap.from(q, { rotate: -40, scale: .4, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: tr, start: 'top 70%' } });
    });
  }
  var rb = document.querySelector('.read-bar');
  if (rb) gsap.to(rb, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.article', start: 'top 80%', end: 'bottom bottom', scrub: .2 } });
  var art = document.querySelector('.post-art');
  if (art) gsap.from(art, { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'power4.out', delay: .5 });
  gsap.utils.toArray('.article h4,.article blockquote,.article li').forEach(function (el) {
    gsap.from(el, { y: 40, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.utils.toArray('.more-posts a').forEach(function (el, i) {
    gsap.from(el, { x: -60, opacity: 0, duration: .8, delay: i * .08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
})();
