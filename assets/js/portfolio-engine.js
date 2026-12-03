(() => {
  'use strict';

  const MAX_PLAYING = 3;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Island navigation ---------- */

  const nav = document.querySelector('[data-nav]');
  const navToggle = document.querySelector('.site-nav__toggle');
  const navMenu = document.getElementById('site-menu');

  if (navToggle && navMenu) {
    const setNav = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navMenu.classList.toggle('is-open', open);
    };
    navToggle.addEventListener('click', () => setNav(navToggle.getAttribute('aria-expanded') !== 'true'));
    navMenu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (
        navMenu.classList.contains('is-open') &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setNav(false);
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 767) setNav(false);
    });
  }

  const island = (() => {
    if (!nav) return null;
    const inner = nav.querySelector('.site-nav__inner');
    if (!inner) return null;

    const hero = document.querySelector('.hero');
    const clearance =
      (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72) + 12;
    const containerMax = () =>
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--container')) || 1240;
    let floating = false;
    let settled = false;
    let anim = null;

    const measurePill = (from) => {
      const prevTransition = inner.style.transition;
      inner.style.transition = 'none';
      inner.style.width = 'max-content';
      const w = inner.offsetWidth;
      inner.style.transition = prevTransition;
      inner.style.width = `${from}px`;
      return w;
    };

    const setFloating = (next, instant = false) => {
      if (next === floating) return;
      floating = next;
      if (anim) {
        anim.cancel();
        anim = null;
      }
      const from = inner.offsetWidth;
      nav.classList.toggle('is-floating', next);
      inner.style.width = '';
      if (instant || reducedMotion.matches || typeof inner.animate !== 'function') return;
      const to = next ? measurePill(from) : Math.min(nav.clientWidth, containerMax());
      inner.style.width = `${from}px`;
      anim = inner.animate(
        [{ width: `${from}px` }, { width: `${to}px` }],
        { duration: 480, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
      );
      anim.onfinish = () => {
        anim = null;
        inner.style.width = '';
      };
    };

    const scrollFallback = () => {
      let ticking = false;
      const check = () => {
        ticking = false;
        const threshold = hero ? hero.offsetTop + hero.offsetHeight - clearance : 12;
        setFloating(window.scrollY > threshold, !settled);
        settled = true;
      };
      window.addEventListener(
        'scroll',
        () => {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(check);
          }
        },
        { passive: true }
      );
      check();
    };

    if (hero && 'IntersectionObserver' in window) {
      try {
        const heroObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[entries.length - 1];
            const instant = !settled;
            settled = true;
            const bounds = heroObserver.rootBounds;
            if (bounds && bounds.bottom > clearance + 200) {
              heroObserver.disconnect();
              scrollFallback();
              return;
            }
            setFloating(!entry.isIntersecting, instant);
          },
          { rootMargin: `0px 0px calc(${clearance}px - 100%) 0px` }
        );
        heroObserver.observe(hero);
      } catch {
        scrollFallback();
      }
    } else {
      scrollFallback();
    }
  })();

  /* ---------- Section awareness ---------- */

  const contactLink = nav ? nav.querySelector('a[href$="#contact"]') : null;
  const contactBand = document.getElementById('contact');
  if (contactLink && contactBand && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        contactLink.classList.toggle('is-section-current', entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    spy.observe(contactBand);
  }

  /* ---------- Reveal ---------- */

  const revealTargets = document.querySelectorAll(
    '.section-head, .discipline, .band__lead, .band__channels, .page-head'
  );
  if (revealTargets.length && 'IntersectionObserver' in window && !reducedMotion.matches) {
    document.documentElement.classList.add('js-reveal');
    document.querySelectorAll('.disciplines .discipline').forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 70, 210)}ms`;
    });
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            entry.target.classList.add('is-revealed');
            reveal.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach((el) => reveal.observe(el));
  }

  /* ---------- Algorithm 1: greedy shortest-column masonry ---------- */

  const grid = document.getElementById('masonry-grid');
  const cards = grid ? Array.from(grid.querySelectorAll('.porto-card')) : [];

  let lastWidth = -1;
  let lastColumns = -1;

  const columnCount = () => {
    const w = window.innerWidth;
    if (w >= 1100) return 4;
    if (w >= 768) return 3;
    return 2;
  };

  function layout() {
    if (!grid) return;
    const K = columnCount();
    const gap = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--grid-gap')
    ) || 16;
    const containerWidth = grid.clientWidth;
    const colWidth = Math.floor((containerWidth - (K - 1) * gap) / K);
    const colHeights = new Array(K).fill(0);

    for (const card of cards) {
      if (card.classList.contains('is-hidden')) continue;
      const ratio = parseFloat(card.dataset.ratio) || 1.0;
      const height = Math.round(colWidth * ratio);

      let col = 0;
      for (let c = 1; c < K; c++) {
        if (colHeights[c] < colHeights[col]) col = c;
      }

      const x = col * (colWidth + gap);
      const y = colHeights[col];
      card.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      card.style.width = `${colWidth}px`;
      card.style.height = `${height}px`;
      colHeights[col] += height + gap;
    }

    const tallest = Math.max(...colHeights, 0);
    grid.style.height = `${Math.max(0, tallest - gap)}px`;
    lastWidth = containerWidth;
    lastColumns = K;
  }

  /* ---------- Algorithm 2: 3-mode media state machine & video scheduler ---------- */

  const scheduler = (() => {
    const autoVideos = grid
      ? Array.from(grid.querySelectorAll('.porto-card[data-mode="autoplay_video"] video'))
      : [];
    const visible = new Map();
    let suspended = false;

    const load = (video) => {
      if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
    };

    const eligible = (video) => {
      const card = video.closest('.porto-card');
      return !(card && card.classList.contains('is-hidden'));
    };

    function apply() {
      const playing = new Set();
      if (!suspended && !document.hidden) {
        Array.from(visible.entries())
          .filter(([video]) => eligible(video))
          .sort((a, b) => b[1] - a[1])
          .slice(0, MAX_PLAYING)
          .forEach(([video]) => playing.add(video));
      }
      for (const video of autoVideos) {
        if (playing.has(video)) {
          load(video);
          if (video.paused) video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      }
    }

    if (autoVideos.length && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.set(entry.target, entry.intersectionRatio);
            else visible.delete(entry.target);
          }
          apply();
        },
        { rootMargin: '150px 0px', threshold: [0, 0.25, 0.6, 0.9] }
      );
      autoVideos.forEach((video) => observer.observe(video));
    }

    document.addEventListener('visibilitychange', apply);

    return {
      refresh: apply,
      suspend() {
        suspended = true;
        apply();
        cards.forEach(stopHover);
      },
      resume() {
        suspended = false;
        apply();
      },
    };
  })();

  function startHover(card) {
    if (card.dataset.mode !== 'hover_video') return;
    const video = card.querySelector('video');
    if (!video) return;
    if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
    card.classList.add('is-playing');
    video.play().catch(() => {});
  }

  function stopHover(card) {
    if (card.dataset.mode !== 'hover_video') return;
    const video = card.querySelector('video');
    if (!video) return;
    video.pause();
    video.currentTime = 0;
    card.classList.remove('is-playing');
  }

  for (const card of cards) {
    if (card.dataset.mode !== 'hover_video') continue;
    card.addEventListener('mouseenter', () => startHover(card));
    card.addEventListener('mouseleave', () => stopHover(card));
    card.addEventListener('focusin', () => startHover(card));
    card.addEventListener('focusout', () => stopHover(card));
  }

  /* ---------- Algorithm 3: instant multi-facet filter ---------- */

  const filters = document.getElementById('filters');
  const emptyState = document.getElementById('empty-state');
  const resultCount = document.getElementById('result-count');
  const resultLabel = document.getElementById('result-label');
  const state = { category: 'All', tag: null, query: '' };

  function applyFilter() {
    let shown = 0;
    for (const card of cards) {
      const tags = card.dataset.tags ? card.dataset.tags.split(',') : [];
      const matchCategory = state.category === 'All' || card.dataset.category === state.category;
      const matchTag = !state.tag || tags.includes(state.tag);
      const matchSearch =
        !state.query || card.dataset.title.includes(state.query) || card.dataset.tags.includes(state.query);
      const visible = matchCategory && matchTag && matchSearch;
      card.classList.toggle('is-hidden', !visible);
      if (visible) shown++;
    }
    if (emptyState) emptyState.hidden = shown > 0;
    if (resultCount) resultCount.textContent = String(shown);
    if (resultLabel) resultLabel.textContent = shown === 1 ? 'work' : 'works';
    layout();
    scheduler.refresh();
  }

  if (filters) {
    const tabs = Array.from(filters.querySelectorAll('[data-category]'));
    const chips = Array.from(filters.querySelectorAll('[data-tag]'));
    const strip = document.getElementById('tag-strip');
    const search = document.getElementById('search');

    const sync = () => {
      for (const tab of tabs) {
        const active = tab.dataset.category === state.category;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', String(active));
      }
      for (const chip of chips) {
        const active = chip.dataset.tag === state.tag;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      }
      if (strip) strip.hidden = !(state.category === 'All' || state.category === 'Software Development');
    };

    tabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        state.category = tab.dataset.category;
        if (state.category !== 'All' && state.category !== 'Software Development') state.tag = null;
        sync();
        applyFilter();
      })
    );

    chips.forEach((chip) =>
      chip.addEventListener('click', () => {
        state.tag = state.tag === chip.dataset.tag ? null : chip.dataset.tag;
        sync();
        applyFilter();
      })
    );

    if (search) {
      search.addEventListener('input', () => {
        state.query = search.value.trim().toLowerCase();
        applyFilter();
      });
    }

    const reset = document.getElementById('reset-filters');
    if (reset) {
      reset.addEventListener('click', () => {
        state.category = 'All';
        state.tag = null;
        state.query = '';
        if (search) search.value = '';
        sync();
        applyFilter();
      });
    }

    sync();
  }

  /* ---------- Initial layout & reflow ---------- */

  if (grid) {
    grid.classList.add('is-masonry');
    layout();
    if (!reducedMotion.matches) {
      requestAnimationFrame(() => requestAnimationFrame(() => grid.classList.add('is-animated')));
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (grid.clientWidth !== lastWidth || columnCount() !== lastColumns) layout();
      }).observe(grid);
    } else {
      window.addEventListener('resize', layout);
    }
  }

  /* ---------- Detail modal & lightbox ---------- */

  const modal = document.getElementById('detail-modal');
  const modalBody = document.getElementById('modal-body');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  let requestToken = 0;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };

  const safeHttp = (value) => {
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
    } catch (err) {
      return null;
    }
  };

  const releaseVideos = (root) => {
    root.querySelectorAll('video').forEach((video) => {
      video.pause();
      video.currentTime = 0;
      video.removeAttribute('src');
      video.load();
    });
  };

  const showStatus = (message, retryId) => {
    modalBody.replaceChildren();
    const status = el('p', 'modal__status', message);
    status.setAttribute('role', 'status');
    if (retryId) {
      status.appendChild(document.createElement('br'));
      const retry = el('button', 'btn btn--outline', 'Retry');
      retry.type = 'button';
      retry.addEventListener('click', () => openDetail(retryId));
      status.appendChild(retry);
    }
    modalBody.appendChild(status);
  };

  const externalButton = (label, href, outline) => {
    const safe = safeHttp(href);
    if (!safe) return null;
    const link = el('a', outline ? 'btn btn--outline' : 'btn', label);
    link.href = safe;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  };

  const openLightbox = (src, alt) => {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.showModal();
  };

  function renderDetail(data) {
    modalBody.replaceChildren();

    const meta = el('div', 'modal__meta');
    meta.appendChild(el('span', 'tag', data.category));
    const created = new Date(`${data.created_at}T00:00:00`);
    if (!Number.isNaN(created.getTime())) {
      meta.appendChild(el('span', '', created.toLocaleDateString('en', { month: 'long', year: 'numeric' })));
    }
    modalBody.appendChild(meta);

    const title = el('h2', 'modal__title', data.title);
    title.id = 'modal-title';
    modalBody.appendChild(title);

    const demo = data.demo_url ? externalButton('Live Demo', data.demo_url, false) : null;
    const repo = data.github_url ? externalButton('GitHub Repository', data.github_url, true) : null;
    if (demo || repo) {
      const actions = el('div', 'modal__actions');
      if (demo) actions.appendChild(demo);
      if (repo) actions.appendChild(repo);
      modalBody.appendChild(actions);
    }

    if (Array.isArray(data.tech_tags) && data.tech_tags.length) {
      const stack = el('ul', 'modal__stack');
      stack.setAttribute('aria-label', 'Technology stack');
      data.tech_tags.forEach((tag) => {
        const item = el('li', 'stack-chip', tag);
        stack.appendChild(item);
      });
      modalBody.appendChild(stack);
    }

    const media = el('div', 'modal__media');
    const ratio = parseFloat(data.aspect_ratio);
    if (ratio > 0) media.style.setProperty('--ratio', String(ratio));
    if (data.main_video && data.media_mode !== 'image_only') {
      const video = document.createElement('video');
      video.controls = true;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.poster = data.main_image;
      video.src = data.main_video;
      media.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = data.main_image;
      img.alt = data.title;
      media.appendChild(img);
    }
    modalBody.appendChild(media);

    if (data.description) {
      modalBody.appendChild(el('p', 'modal__description', data.description));
    }

    if (Array.isArray(data.details) && data.details.length) {
      const list = el('div', 'modal__details');
      const images = [];
      data.details.forEach((detail) => {
        const figure = el('figure', 'detail');
        if (detail.media_type === 'video') {
          const video = document.createElement('video');
          video.controls = true;
          video.playsInline = true;
          video.preload = 'metadata';
          video.src = detail.file_path;
          figure.appendChild(video);
        } else {
          const zoom = el('button', 'detail__zoom');
          zoom.type = 'button';
          zoom.setAttribute('aria-label', `Zoom image${detail.caption ? ': ' + detail.caption : ''}`);
          const img = document.createElement('img');
          img.src = detail.file_path;
          img.alt = detail.caption || data.title;
          img.loading = 'lazy';
          img.decoding = 'async';
          zoom.appendChild(img);
          zoom.addEventListener('click', () => openLightbox(detail.file_path, img.alt));
          figure.appendChild(zoom);
          images.push(img);
        }
        if (detail.caption) figure.appendChild(el('figcaption', '', detail.caption));
        list.appendChild(figure);
      });
      modalBody.appendChild(list);

      const settled = images.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) resolve();
            else {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
            }
          })
      );
      const token = requestToken;
      Promise.all(settled).then(() => {
        if (token !== requestToken) return;
        const ratios = images.filter((img) => img.naturalWidth > 0).map((img) => img.naturalHeight / img.naturalWidth);
        if (ratios.length >= 2 && Math.max(...ratios) - Math.min(...ratios) > 0.1) {
          list.classList.add('is-grid');
        }
      });
    }

    modalBody.scrollTop = 0;
  }

  async function openDetail(id) {
    const token = ++requestToken;
    if (!modal.open) {
      scheduler.suspend();
      document.body.classList.add('is-locked');
      modal.showModal();
    }
    showStatus('Loading');
    try {
      const response = await fetch(`api/portfolio_detail.php?id=${encodeURIComponent(id)}`, {
        headers: { Accept: 'application/json' },
      });
      const payload = await response.json().catch(() => null);
      if (token !== requestToken) return;
      if (!response.ok || !payload || payload.status !== 'ok') {
        throw new Error((payload && payload.message) || 'Request failed');
      }
      renderDetail(payload.data);
    } catch (err) {
      if (token !== requestToken) return;
      showStatus(`Could not load this work. ${err.message}.`, id);
    }
  }

  if (modal && modalBody && lightbox && lightboxImg) {
    if (grid) {
      grid.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-open]');
        if (trigger) openDetail(trigger.dataset.open);
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
    modal.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => modal.close()));
    modal.addEventListener('close', () => {
      requestToken++;
      releaseVideos(modal);
      modalBody.replaceChildren();
      document.body.classList.remove('is-locked');
      scheduler.resume();
    });

    lightbox.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('close', () => {
      lightboxImg.removeAttribute('src');
    });
  }

  window.portfolioEngine = { layout };
})();
