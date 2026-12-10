/* Amplify Weddings — site behaviour */
(function () {
  // ===== 1. Your details: fill these in =====
  const WHATSAPP_NUMBER = '917879964770';
  const PHONE_DISPLAY  = '+91 78799 64770';
  const EMAIL          = 'support@amplifydigitalservices.com';

  // ===== 3. Mobile menu =====
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('mobileMenu');
  const setMenuOpen = (open) => {
    if (!btn || !menu) return;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  if (btn && menu) {
    btn.addEventListener('click', () => setMenuOpen(menu.hidden));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !e.target.closest('header.site-header')) setMenuOpen(false);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) setMenuOpen(false);
    });
  }

  // ===== Header height: used for anchor scroll-padding-top =====
  const header = document.querySelector('header');
  if (header) {
    const setNav = () => document.documentElement.style.setProperty('--navh', header.offsetHeight + 'px');
    setNav();
    window.addEventListener('resize', setNav);
  }

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Hero: your Magnific video, played by scrolling =====
  // Scrolling down plays video/amplify-doors.mp4 (your original file): the doors open.
  // Scrolling up plays video/amplify-doors-reverse.mp4 (the same film reversed): the doors close.
  // Each plays at natural speed toward the point you have scrolled to, then pauses; the two are
  // swapped on the exact same frame, so the change of direction is seamless.
  const hero = document.querySelector('.vhero');
  const vid = hero && hero.querySelector('.hVid:not(.hVidR)');
  const rev = hero && hero.querySelector('.hVidR');
  if (hero && vid && rev && !calm) {
    const SEQ_END = 0.62;              // share of the hero scroll that belongs to the video
    hero.classList.add('vlive');
    if (header) document.documentElement.classList.add('has-gate');
    [vid, rev].forEach((v) => { v.muted = true; v.pause(); });
    let dur = 0, dir = 'f', switching = false, navShown = false;
    const syncHeader = (show) => {
      if (!header || show === navShown) return;
      navShown = show;
      header.classList.toggle('is-visible', navShown);
      if (!navShown) setMenuOpen(false);
    };
    const meta = () => { if (vid.duration && isFinite(vid.duration)) dur = vid.duration; };
    ['loadedmetadata', 'durationchange', 'canplay'].forEach((e) => vid.addEventListener(e, meta));
    vid.addEventListener('loadeddata', () => {
      if (dir === 'f' && vid.currentTime < 0.02 && rawP() < 0.01) vid.currentTime = 0.02;
    }, { once: true });
    meta();
    const rawP = () => {
      const r = hero.getBoundingClientRect();
      const total = hero.offsetHeight - window.innerHeight;
      return total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 1;
    };
    const portrait = () => window.innerHeight > window.innerWidth * 1.05;
    const filmTime = () => dir === 'f' ? vid.currentTime : Math.max(0, dur - rev.currentTime);
    const play = (v, rate) => {
      v.playbackRate = rate;
      if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
    };
    // swap to the other video at the same moment of the film
    const swapTo = (d, t) => {
      switching = true;
      const from = d === 'f' ? rev : vid, to = d === 'f' ? vid : rev;
      from.pause();
      const done = () => {
        to.removeEventListener('seeked', done);
        dir = d; hero.classList.toggle('rev', d === 'r'); switching = false;
      };
      to.addEventListener('seeked', done);
      to.currentTime = d === 'f' ? t : Math.max(0, dur - t);
      setTimeout(() => { if (switching) done(); }, 700);   // safety net
    };
    const loop = () => {
      const p = rawP();
      const pastHero = hero.getBoundingClientRect().bottom <= 0 || p >= 0.99;
      if (dur && !switching) {
        const t = filmTime();
        const target = Math.min(p / SEQ_END, 1) * dur;
        const gap = target - t;
        const rate = Math.abs(gap) > 2 ? 1.6 : 1;
        if (gap > 0.04) {                                   // doors opening
          if (dir !== 'f') swapTo('f', t); else play(vid, rate);
        } else if (gap < -0.04) {                           // doors closing
          if (dir !== 'r') swapTo('r', t); else play(rev, rate);
        } else { vid.pause(); rev.pause(); }
        const ft = filmTime();
        const done = ft >= dur - 0.06;
        const effectiveP = done ? p : Math.min(p, ft / dur * SEQ_END);
        hero.style.setProperty('--p', effectiveP.toFixed(4));
        if (portrait()) hero.style.setProperty('--vx', (50 + 20 * Math.min(Math.max((ft / dur - 0.72) / 0.12, 0), 1)).toFixed(1) + '%');
        syncHeader(pastHero || (navShown ? effectiveP >= 0.59 : effectiveP >= 0.63));
      } else if (!dur) {
        hero.style.setProperty('--p', pastHero ? '1' : '0');
        syncHeader(pastHero);
      } else if (pastHero) {
        syncHeader(true);
      }
      requestAnimationFrame(loop);
    };
    // iOS needs a user gesture before a video may play
    const unlock = () => {
      [vid, rev].forEach((v) => { const pr = v.play(); if (pr && pr.then) pr.then(() => v.pause()).catch(() => {}); });
      ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((e) => window.removeEventListener(e, unlock));
    };
    ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((e) => window.addEventListener(e, unlock, { passive: true }));
    requestAnimationFrame(loop);
  }

  if (vid && calm) {                     // reduced motion: show the final wedding scene
    vid.addEventListener('loadedmetadata', () => { vid.currentTime = Math.max(0, vid.duration - 0.05); });
  }

  // ===== 2. Phone number in the Enquire section =====
  const callLink = document.getElementById('callLink');
  if (callLink && PHONE_DISPLAY) {
    callLink.textContent = PHONE_DISPLAY;
    callLink.href = 'tel:' + PHONE_DISPLAY.replace(/[^\d+]/g, '');
  }

  // ===== 4. Enquiry form -> WhatsApp (or email) =====
  const form = document.getElementById('enquiryForm');
  const note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const d = Object.fromEntries(new FormData(form).entries());
      const text = [
        'Namaste Amplify Weddings!',
        'Couple: ' + (d.names || '-'),
        'Phone: ' + (d.phone || '-'),
        'Wedding date: ' + (d.date || '-'),
        'City / venue: ' + (d.city || '-'),
        'Guests: ' + (d.guests || '-'),
        'Need: ' + (d.service || '-'),
        'Dream: ' + (d.message || '-'),
      ].join('\n');
      let url = '';
      if (WHATSAPP_NUMBER) url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
      else if (EMAIL) url = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Wedding enquiry — ' + (d.names || '')) + '&body=' + encodeURIComponent(text);
      if (!url) {
        if (note) note.textContent = 'Add your WhatsApp number or email at the top of js/main.js to receive enquiries.';
        return;
      }
      const win = window.open(url, '_blank', 'noopener');
      if (note) {
        note.textContent = 'Thank you! Opening WhatsApp with your enquiry details… ';
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'Tap here if it did not open.';
        link.style.textDecoration = 'underline';
        note.appendChild(link);
      }
      if (!win) window.location.href = url;
      form.reset();
    });
  }

  // ===== 5. Scrolling & cursor-animated 35-photo Gallery =====
  const GALLERY_PHOTOS = [
    { src: 'images/gallery/gallery-13.jpg', cat: 'bridal', label: 'Bridal Entry', title: 'Sparkler Aisle Walk', featured: true },
    { src: 'images/gallery/gallery-16.jpg', cat: 'haldi', label: 'Haldi', title: 'Golden Turmeric Blessings', featured: true },
    { src: 'images/gallery/gallery-12.jpg', cat: 'mandap', label: 'Varmala', title: 'Rose Petals & Cold Pyro', featured: true },
    { src: 'images/gallery/gallery-02.jpg', cat: 'baraat', label: 'Baraat', title: 'Dhol Beats & Groom Squad', featured: true },
    { src: 'images/gallery/gallery-35.jpg', cat: 'mandap', label: 'Pheras', title: 'Crimson Mandap Vows', featured: true },
    { src: 'images/gallery/gallery-11.jpg', cat: 'mandap', label: 'Grand Finale', title: 'Palace Fireworks Night', featured: true },
    { src: 'images/gallery/gallery-18.jpg', cat: 'haldi', label: 'Mehendi', title: 'Intricate Henna Circle', featured: true },
    { src: 'images/gallery/gallery-22.jpg', cat: 'bridal', label: 'Bridal Walk', title: 'Walking With Family', featured: true },
    { src: 'images/gallery/gallery-14.jpg', cat: 'mandap', label: 'Mandap', title: 'Floral Arch & Colour Smoke', featured: true },
    { src: 'images/gallery/gallery-15.jpg', cat: 'bridal', label: 'Portraits', title: 'Royal Evening Portrait', featured: true },
    { src: 'images/gallery/gallery-01.jpg', cat: 'baraat', label: 'Groom Prep', title: 'Safa & Sherwani Moments' },
    { src: 'images/gallery/gallery-03.jpg', cat: 'baraat', label: 'Groomsmen', title: 'Classic Palace Squad' },
    { src: 'images/gallery/gallery-04.jpg', cat: 'baraat', label: 'Baraat Entry', title: 'Celebration With Friends' },
    { src: 'images/gallery/gallery-05.jpg', cat: 'bridal', label: 'Couple', title: 'Bridal Nath & Veil Detail' },
    { src: 'images/gallery/gallery-06.jpg', cat: 'bridal', label: 'Couple', title: 'Candid Smile in Crimson' },
    { src: 'images/gallery/gallery-07.jpg', cat: 'baraat', label: 'Groom', title: 'Golden Sherwani Details' },
    { src: 'images/gallery/gallery-08.jpg', cat: 'mandap', label: 'Mandap', title: 'Floral Canopy Ceremony' },
    { src: 'images/gallery/gallery-09.jpg', cat: 'bridal', label: 'Rituals', title: 'Gathbandhan & Chooda' },
    { src: 'images/gallery/gallery-10.jpg', cat: 'mandap', label: 'Celebration', title: 'Shower of Rose Petals' },
    { src: 'images/gallery/gallery-17.jpg', cat: 'mandap', label: 'Destination', title: 'Seaside Floral Mandap' },
    { src: 'images/gallery/gallery-19.jpg', cat: 'haldi', label: 'Mehendi', title: 'Bridesmaids Joyful Frame' },
    { src: 'images/gallery/gallery-20.jpg', cat: 'bridal', label: 'First Look', title: 'Family & Bride Smiles' },
    { src: 'images/gallery/gallery-21.jpg', cat: 'bridal', label: 'Heritage', title: 'Temple Steps & Gajra' },
    { src: 'images/gallery/gallery-23.jpg', cat: 'haldi', label: 'Haldi Fun', title: 'Family Dance & Colours' },
    { src: 'images/gallery/gallery-24.jpg', cat: 'bridal', label: 'Heritage', title: 'Crimson Silk & Stone' },
    { src: 'images/gallery/gallery-25.jpg', cat: 'bridal', label: 'Editorial', title: 'Ivory Gold Courtyard' },
    { src: 'images/gallery/gallery-26.jpg', cat: 'bridal', label: 'Editorial', title: 'Golden Dusk Temple' },
    { src: 'images/gallery/gallery-27.jpg', cat: 'bridal', label: 'Editorial', title: 'Carved Doors & Steps' },
    { src: 'images/gallery/gallery-28.jpg', cat: 'bridal', label: 'Rituals', title: 'Jasmine & Brass Basket' },
    { src: 'images/gallery/gallery-29.jpg', cat: 'haldi', label: 'Haldi', title: 'Dhol Party Squad' },
    { src: 'images/gallery/gallery-30.jpg', cat: 'haldi', label: 'Haldi', title: 'Marigold Petal Circle' },
    { src: 'images/gallery/gallery-31.jpg', cat: 'mandap', label: 'Pheras', title: 'Fireworks Under Stars' },
    { src: 'images/gallery/gallery-32.jpg', cat: 'bridal', label: 'Bridal', title: 'Dhadkan Veil Silhouette' },
    { src: 'images/gallery/gallery-33.jpg', cat: 'bridal', label: 'Bridal', title: 'Roop Bridal Glow' },
    { src: 'images/gallery/gallery-34.jpg', cat: 'bridal', label: 'Bridal', title: 'Shringar Jewellery Detail' }
  ];

  const galTrack = document.getElementById('galTrack');
  const galMasonry = document.getElementById('galMasonry');
  const galMoreBtn = document.getElementById('galMoreBtn');
  const galFullWrap = document.getElementById('galFullWrap');
  const galTabs = document.querySelectorAll('.gal-tab');
  const galModal = document.getElementById('galLightbox');
  const galModalBody = document.getElementById('galModalBody');
  const galModalCat = document.getElementById('galModalCat');
  const galModalTitle = document.getElementById('galModalTitle');
  const galModalCount = document.getElementById('galModalCount');
  const galClose = galModal && galModal.querySelector('.gal-close');
  const galPrev = galModal && galModal.querySelector('.gal-prev');
  const galNext = galModal && galModal.querySelector('.gal-next');

  const attachTilt = (el) => {
    if (calm) return;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  };

  const makeCard = (item, idx, cls, getList) => {
    const wrap = document.createElement('article');
    wrap.className = cls + ' gal-item';
    wrap.dataset.cat = item.cat;
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('aria-label', 'View ' + item.title);
    wrap.innerHTML =
      '<div class="gal-frame"><img src="' + item.src + '" alt="' + item.title + '" loading="lazy" decoding="async"></div>' +
      '<div class="gal-cap"><span class="gal-tag">' + item.label + '</span><h3 class="gal-title">' + item.title + '</h3></div>';
    attachTilt(wrap);
    const open = () => {
      const list = getList ? getList() : GALLERY_PHOTOS;
      const pos = Math.max(0, list.indexOf(item));
      openLightbox(pos, list);
    };
    wrap.addEventListener('click', open);
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    return wrap;
  };

  let activeList = GALLERY_PHOTOS.slice();
  let activeIdx = 0;

  const renderLightbox = () => {
    if (!galModalBody || !activeList.length) return;
    const item = activeList[activeIdx];
    galModalBody.innerHTML = '';
    const im = document.createElement('img');
    im.src = item.src;
    im.alt = item.title;
    galModalBody.appendChild(im);
    if (galModalCat) galModalCat.textContent = item.label;
    if (galModalTitle) galModalTitle.textContent = item.title;
    if (galModalCount) galModalCount.textContent = (activeIdx + 1) + ' / ' + activeList.length;
  };

  const openLightbox = (idx, list) => {
    if (!galModal) return;
    activeList = list || GALLERY_PHOTOS;
    activeIdx = ((idx % activeList.length) + activeList.length) % activeList.length;
    renderLightbox();
    galModal.hidden = false;
  };

  const closeLightbox = () => {
    if (!galModal || !galModalBody) return;
    galModal.hidden = true;
    galModalBody.innerHTML = '';
  };

  if (galTrack) {
    const featured = GALLERY_PHOTOS.filter((p) => p.featured);
    [featured, featured].forEach((batch, pass) => {
      batch.forEach((item) => {
        const globalIdx = GALLERY_PHOTOS.indexOf(item);
        const card = makeCard(item, globalIdx, 'gal-slide');
        if (pass === 1) {
          card.setAttribute('aria-hidden', 'true');
          card.tabIndex = -1;
        }
        galTrack.appendChild(card);
      });
    });
  }

  let masonryBuilt = false;
  let currentFilter = 'all';
  const getFilteredList = () => currentFilter === 'all' ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter((p) => p.cat === currentFilter);
  const buildMasonry = () => {
    if (masonryBuilt || !galMasonry) return;
    GALLERY_PHOTOS.forEach((item, idx) => {
      galMasonry.appendChild(makeCard(item, idx, 'gal-mcard', getFilteredList));
    });
    masonryBuilt = true;
  };

  const applyFilter = (filter) => {
    currentFilter = filter;
    if (!galMasonry) return;
    galMasonry.querySelectorAll('.gal-mcard').forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.cat !== filter;
    });
  };

  if (galMoreBtn && galFullWrap) {
    galMoreBtn.addEventListener('click', () => {
      const expanding = galFullWrap.hidden;
      if (expanding) buildMasonry();
      galFullWrap.hidden = !expanding;
      galMoreBtn.setAttribute('aria-expanded', String(expanding));
      galMoreBtn.textContent = expanding ? 'Show Less' : 'More Photos (' + GALLERY_PHOTOS.length + ')';
      if (expanding) galFullWrap.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
    });
  }

  if (galTabs.length) {
    galTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        galTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        applyFilter(tab.dataset.filter || 'all');
      });
    });
  }

  if (galModal) {
    if (galClose) galClose.addEventListener('click', closeLightbox);
    if (galPrev) galPrev.addEventListener('click', () => { activeIdx = (activeIdx - 1 + activeList.length) % activeList.length; renderLightbox(); });
    if (galNext) galNext.addEventListener('click', () => { activeIdx = (activeIdx + 1) % activeList.length; renderLightbox(); });
    galModal.addEventListener('click', (e) => { if (e.target === galModal) closeLightbox(); });
    let swipeStartX = 0, swipeStartY = 0;
    galModal.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      swipeStartX = e.touches[0].clientX;
      swipeStartY = e.touches[0].clientY;
    }, { passive: true });
    galModal.addEventListener('touchend', (e) => {
      if (galModal.hidden || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - swipeStartX;
      const dy = e.changedTouches[0].clientY - swipeStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        activeIdx = (activeIdx + (dx < 0 ? 1 : -1) + activeList.length) % activeList.length;
        renderLightbox();
      }
    }, { passive: true });
    window.addEventListener('keydown', (e) => {
      if (galModal.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') { activeIdx = (activeIdx - 1 + activeList.length) % activeList.length; renderLightbox(); }
      else if (e.key === 'ArrowRight') { activeIdx = (activeIdx + 1) % activeList.length; renderLightbox(); }
    });
  }

  // ===== 6. Older browsers without scroll-driven animations =====
  // Chrome, Edge and new Safari run the scroll animations in pure CSS.
  // Elsewhere the page shows every section fully drawn, with no motion.
  if (!(window.CSS && CSS.supports && CSS.supports('animation-timeline', 'view()'))) {
    document.documentElement.classList.add('no-scroll-anim');
  }
})();
