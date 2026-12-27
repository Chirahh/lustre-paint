import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope';
import './styles/base.css';
import './styles/header-hero.css';
import './styles/palette.css';
import './styles/finishes.css';
import './styles/lower.css';

import { PALETTE, FINISHES } from './data.js';
import { LiquidSurface } from './water.js';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const MAX_SAMPLES = 3;
const START_COLOR = PALETTE[0].id;

const colorById = new Map(PALETTE.map((color) => [color.id, color]));
const getColor = (id) => colorById.get(id) || PALETTE[0];

let activeId = START_COLOR;
let currentFinish = 'matte';
const bag = new Set();
let bagSuccess = false;
let toastTimer = 0;

/* ==========================================================================
   Build dynamic markup
   ========================================================================== */

const paletteGrid = $('#palette-grid');
paletteGrid.innerHTML = PALETTE.map((color) => {
  return `
    <button
      type="button"
      class="swatch"
      data-id="${color.id}"
      data-tone="${color.tone}"
      aria-pressed="false"
      aria-label="${color.name}, ${color.family.toLowerCase()}. Tap to ripple and select."
      style="--sw-color: ${color.hex}"
    >
      <canvas class="swatch__canvas" aria-hidden="true"></canvas>
      <span class="swatch__scrim" aria-hidden="true"></span>
      <span class="swatch__no" aria-hidden="true">${color.no}</span>
      <span class="swatch__check" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
      </span>
      <span class="swatch__hint" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="10" />
        </svg>
        Tap to ripple
      </span>
      <span class="swatch__meta">
        <span class="swatch__family">${color.family}</span>
        <span class="swatch__name">${color.name}</span>
        <span class="swatch__code">${color.code} · Velvet Matte</span>
      </span>
    </button>
  `;
}).join('');

const roomSwatches = $('#room-swatches');
roomSwatches.innerHTML = PALETTE.map((color) => {
  return `
    <button
      type="button"
      class="room-chip"
      data-id="${color.id}"
      aria-pressed="false"
      style="--c: ${color.hex}"
      title="${color.name}"
    >
      <span class="room-chip__dot" aria-hidden="true"></span>
      <span class="room-chip__name">${color.name}</span>
    </button>
  `;
}).join('');

/* ==========================================================================
   Hero 3D paint sculpture
   ========================================================================== */

const heroStage = $('#hero-stage');
let heroScene = { setColors() {} };

// Three.js and the studio scene are loaded as a separate chunk so the page paints and the
// swatches become interactive first. If the chunk or WebGL fails, the CSS sculpture takes over.
import('./hero3d.js')
  .then(({ initHeroScene }) => {
    try {
      heroScene = initHeroScene($('#hero-canvas'), heroStage, getColor(activeId).trio);
    } catch (error) {
      console.warn('[Lustre] Hero scene could not start, showing fallback.', error);
      heroStage.classList.add('is-fallback');
    }
  })
  .catch((error) => {
    console.warn('[Lustre] Hero scene failed to load, showing fallback.', error);
    heroStage.classList.add('is-fallback');
  });

/* ==========================================================================
   Liquid swatches
   ========================================================================== */

const swatchSurfaces = new Map();
const swatchButtons = $$('.swatch', paletteGrid);

swatchButtons.forEach((button, index) => {
  const canvas = $('.swatch__canvas', button);
  const surface = new LiquidSurface(canvas, {
    colors: getColor(button.dataset.id).trio,
    seed: index + 1,
    fps: 45,
  });
  swatchSurfaces.set(button.dataset.id, surface);

  if (!surface.ok) return;

  let lastRipple = 0;
  const rippleFromPointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp((event.clientX - rect.left) / rect.width, 0.04, 0.96);
    const ny = clamp((event.clientY - rect.top) / rect.height, 0.05, 0.92);
    surface.ripple(nx, ny);
    lastRipple = performance.now();
  };

  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') surface.setHover(true);
  });
  button.addEventListener('pointerleave', () => surface.setHover(false));

  button.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    rippleFromPointer(event);
  });

  button.addEventListener('click', (event) => {
    // Keyboard activation (and programmatic clicks) ripple from the centre.
    if (event.detail === 0 || performance.now() - lastRipple > 600) {
      surface.ripple(0.5, 0.5);
    }
    selectColor(button.dataset.id);
  });
});

/* ==========================================================================
   Selection state
   ========================================================================== */

const heroName = $('#hero-name');
const heroDot = $('#hero-dot');
const heroIndex = $('#hero-index');
const story = $('#colour-story');
const storyOrb = $('#story-orb');
const addBtn = $('#add-sample');
const addLabel = $('#add-sample-label');
const addIcon = $('.btn__plus', addBtn);

const roomWall = $('.room-wall');
const roomSheen = $('#room-sheen');
const roomBadgeDot = $('#room-badge-dot');
const roomCaption = $('#room-caption');
const roomCurrentName = $('#room-current-name');
const roomCurrentFinish = $('#room-current-finish');
const roomChips = $$('.room-chip', roomSwatches);
const finishButtons = $$('#room-finish button');

function swapText(element, value) {
  if (!element || element.textContent === value) return;
  element.textContent = value;
  if (!reduceMotion.matches && element.animate) {
    element.animate(
      [
        { opacity: 0, transform: 'translateY(7px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    );
  }
}

function updateStory(color) {
  story.style.setProperty('--story-color', color.hex);
  swapText($('#story-code'), color.code);
  swapText($('#story-name'), color.name);
  swapText($('#story-desc'), color.description);
  swapText($('#story-undertone'), color.undertone);
  swapText($('#story-light'), color.light);
  swapText($('#story-pairs'), color.pairs);

  if (!reduceMotion.matches && storyOrb.animate) {
    storyOrb.animate(
      [
        { transform: 'scale(1) rotate(0deg)' },
        { transform: 'scale(1.1) rotate(-7deg)' },
        { transform: 'scale(1) rotate(0deg)' },
      ],
      { duration: 720, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  }
}

function updateAddButton() {
  const inBag = bag.has(activeId);
  const full = bag.size >= MAX_SAMPLES;
  addBtn.classList.toggle('is-added', inBag);
  addIcon.textContent = inBag ? '✓' : '+';
  addLabel.textContent = inBag ? 'In your sample bag' : full ? 'Sample bag full (3)' : 'Add to sample bag';
}

function selectColor(id, { force = false } = {}) {
  const color = getColor(id);
  if (!color) return;
  const changed = force || color.id !== activeId;
  activeId = color.id;

  document.documentElement.style.setProperty('--active-color', color.hex);

  // Hero sculpture + caption
  heroScene.setColors(color.trio);
  swapText(heroName, color.name);
  heroDot.style.backgroundColor = color.hex;
  heroIndex.textContent = `${color.no} / ${String(PALETTE.length).padStart(2, '0')}`;

  // Collection swatches
  swatchButtons.forEach((button) => {
    const isActive = button.dataset.id === color.id;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  // Story panel
  if (changed) updateStory(color);

  // Room visualiser
  roomWall.style.fill = color.hex;
  roomBadgeDot.style.backgroundColor = color.hex;
  roomCurrentName.textContent = color.name;
  roomCaption.textContent = `${color.name} · ${FINISHES[currentFinish].name}`;
  roomChips.forEach((chip) => {
    const isActive = chip.dataset.id === color.id;
    chip.classList.toggle('is-active', isActive);
    chip.setAttribute('aria-pressed', String(isActive));
  });

  // Bag button state for the newly selected colour
  updateAddButton();
}

roomChips.forEach((chip) => {
  chip.addEventListener('click', () => selectColor(chip.dataset.id));
});

function stepColor(direction) {
  const index = PALETTE.findIndex((color) => color.id === activeId);
  const next = (index + direction + PALETTE.length) % PALETTE.length;
  selectColor(PALETTE[next].id);
}
$('#hero-prev').addEventListener('click', () => stepColor(-1));
$('#hero-next').addEventListener('click', () => stepColor(1));

/* ==========================================================================
   Room finishes
   ========================================================================== */

function setFinish(key) {
  const finish = FINISHES[key];
  if (!finish) return;
  currentFinish = key;
  finishButtons.forEach((button) => {
    const isActive = button.dataset.finish === key;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  roomSheen.setAttribute('opacity', String(finish.sheen));
  roomCurrentFinish.textContent = finish.name;
  roomCaption.textContent = `${getColor(activeId).name} · ${finish.name}`;
}
finishButtons.forEach((button) => {
  button.addEventListener('click', () => setFinish(button.dataset.finish));
});

/* ==========================================================================
   Sample bag
   ========================================================================== */

const bagDialog = $('#sample-bag');
const bagBody = $('#bag-body');
const bagFoot = $('#bag-foot');
const bagCount = $('#bag-count');

const emptyBagMarkup = `
  <div class="bag-empty">
    <span class="bag-empty__blob" aria-hidden="true"></span>
    <h3>Room for three colours.</h3>
    <p>Tap a swatch you love, add it to your bag, and we’ll post you the real thing to try at home.</p>
    <button class="btn btn--ink" id="bag-browse" type="button">Find your colour</button>
  </div>
`;

const successBagMarkup = `
  <div class="bag-success">
    <span class="bag-success__tick" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
    </span>
    <h3>Your colour edit is reserved.</h3>
    <p>Lovely choices. We’ll be in touch to confirm delivery — your hand-painted samples will arrive within 2–4 days.</p>
    <button class="btn btn--ink" id="bag-continue" type="button">Continue exploring</button>
  </div>
`;

function renderBag() {
  const count = bag.size;
  $('#bag-title-count').textContent = String(count);

  if (bagSuccess) {
    bagBody.innerHTML = successBagMarkup;
    bagFoot.innerHTML = '';
    bagFoot.hidden = true;
    return;
  }

  if (count === 0) {
    bagBody.innerHTML = emptyBagMarkup;
    bagFoot.innerHTML = '';
    bagFoot.hidden = true;
    return;
  }

  bagFoot.hidden = false;
  bagBody.innerHTML = Array.from(bag)
    .map((id) => {
      const color = getColor(id);
      return `
        <div class="bag-item">
          <span class="bag-item__dot" style="--c: ${color.hex}" aria-hidden="true"></span>
          <span class="bag-item__info">
            <small>${color.code} · Hand-painted sample</small>
            <strong>${color.name}</strong>
            <span>${color.family}</span>
          </span>
          <button
            class="bag-item__remove"
            type="button"
            data-remove="${color.id}"
            aria-label="Remove ${color.name} from sample bag"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      `;
    })
    .join('');

  const remaining = MAX_SAMPLES - count;
  const hint =
    remaining > 0
      ? `You can add ${remaining} more ${remaining === 1 ? 'colour' : 'colours'} to your edit, or reserve your samples now. Each is a complimentary 10ml hand-painted pot.`
      : 'Your edit is complete. Three complimentary 10ml hand-painted pots will be mixed and posted to you.';

  bagFoot.innerHTML = `
    <div class="bag__progress">
      <span>Your selection</span>
      <span>${count} of ${MAX_SAMPLES} samples</span>
    </div>
    <p>${hint}</p>
    <button class="btn btn--ink btn--full" id="bag-reserve" type="button">
      Reserve my samples
      <span class="btn__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </button>
  `;
}

function updateBagUI({ bump = false } = {}) {
  const count = bag.size;
  $('#menu-bag-count').textContent = String(count);
  $('#footer-bag-count').textContent = String(count);
  if (bagCount.textContent !== String(count)) {
    bagCount.textContent = String(count);
    if (bump && !reduceMotion.matches) {
      bagCount.classList.remove('is-bumped');
      void bagCount.offsetWidth;
      bagCount.classList.add('is-bumped');
    }
  }
  renderBag();
  updateAddButton();
}

function openBag() {
  bagSuccess = false;
  renderBag();
  closeMenu();
  if (typeof bagDialog.showModal === 'function') {
    if (!bagDialog.open) bagDialog.showModal();
  } else {
    bagDialog.setAttribute('open', '');
  }
  document.documentElement.classList.add('has-dialog');
}

function closeBag() {
  if (typeof bagDialog.close === 'function' && bagDialog.open) bagDialog.close();
  else bagDialog.removeAttribute('open');
  document.documentElement.classList.remove('has-dialog');
}

$('#open-bag').addEventListener('click', openBag);
$('#bag-close').addEventListener('click', closeBag);
$$('[data-open-bag]').forEach((button) => button.addEventListener('click', openBag));

bagDialog.addEventListener('close', () => {
  document.documentElement.classList.remove('has-dialog');
});
bagDialog.addEventListener('click', (event) => {
  if (event.target === bagDialog) closeBag();
});

bagBody.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) {
    const color = getColor(removeButton.dataset.remove);
    bag.delete(removeButton.dataset.remove);
    bagSuccess = false;
    updateBagUI();
    $('#bag-close')?.focus();
    showToast(`${color.name} removed from your sample bag`, '#8b9691');
    return;
  }

  if (event.target.closest('#bag-browse')) {
    closeBag();
    $('#collection').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    return;
  }

  if (event.target.closest('#bag-continue')) {
    if (event.target.closest('#bag-continue')) {
      bag.clear();
      bagSuccess = false;
      closeBag();
      updateBagUI();
    }
  }
});

bagFoot.addEventListener('click', (event) => {
  if (event.target.closest('#bag-reserve')) {
    bagSuccess = true;
    renderBag();
    bagBody.scrollTop = 0;
    // The reserve button was just replaced, so move focus inside the dialog to keep Escape working.
    $('#bag-continue', bagBody)?.focus();
  }
});

addBtn.addEventListener('click', () => {
  if (bag.has(activeId)) {
    openBag();
    return;
  }
  if (bag.size >= MAX_SAMPLES) {
    showToast('Your bag already holds three samples — remove one to add another.');
    openBag();
    return;
  }
  const color = getColor(activeId);
  bag.add(color.id);
  updateBagUI({ bump: true });
  showToast(`${color.name} added to your sample bag`, color.hex);

  if (!reduceMotion.matches && addIcon.animate) {
    addIcon.animate(
      [{ transform: 'scale(0.6) rotate(-40deg)' }, { transform: 'scale(1.2) rotate(8deg)' }, { transform: 'scale(1)' }],
      { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    );
  }
});

/* ==========================================================================
   Header, menu, reveal, consult form, toast
   ========================================================================== */

const header = $('#site-header');
const menuToggle = $('#menu-toggle');
const mobileMenu = $('#mobile-menu');
const main = $('#main');
const footer = $('.site-footer');

function onScroll() {
  header.classList.toggle('is-scrolled', window.scrollY > 12);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileMenu.classList.toggle('is-open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  if (main) main.inert = open;
  if (footer) footer.inert = open;
}
function closeMenu() {
  if (document.body.classList.contains('menu-open')) setMenu(false);
}
menuToggle.addEventListener('click', () => {
  setMenu(!document.body.classList.contains('menu-open'));
});
$$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 980) closeMenu();
});

// Scroll reveals
const revealElements = $$('.reveal');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Consultation form
const consultForm = $('#consult-form');
const consultEmail = $('#consult-email');
const consultStatus = $('#consult-status');
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

consultForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = consultEmail.value.trim();

  if (!emailPattern.test(value)) {
    consultForm.classList.remove('is-error');
    void consultForm.offsetWidth;
    consultForm.classList.add('is-error');
    consultStatus.classList.remove('is-success');
    consultStatus.classList.add('is-error');
    consultStatus.textContent = 'Please enter a valid email address — for example, you@home.com.';
    consultEmail.setAttribute('aria-invalid', 'true');
    consultEmail.focus();
    return;
  }

  consultEmail.removeAttribute('aria-invalid');
  consultForm.classList.remove('is-error');
  consultForm.hidden = true;
  consultStatus.classList.remove('is-error');
  consultStatus.classList.add('is-success');
  consultStatus.textContent = `Lovely — we’ll be in touch at ${value} within 2 working days, with three shades to start with.`;
});

consultEmail.addEventListener('input', () => {
  if (consultForm.classList.contains('is-error')) {
    consultForm.classList.remove('is-error');
    consultStatus.classList.remove('is-error');
    consultStatus.textContent = '';
    consultEmail.removeAttribute('aria-invalid');
  }
});

// Toast
const toast = $('#toast');
const toastText = $('#toast-text');
const toastDot = $('#toast-dot');

function showToast(message, dotColor) {
  toastText.textContent = message;
  toastDot.style.backgroundColor = dotColor || 'var(--accent)';
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3300);
}

$$('[data-soon]').forEach((button) => {
  button.addEventListener('click', () => {
    const label = button.dataset.soon;
    showToast(`${label} opens soon — book a colour consult to hear first.`, '#F4C468');
  });
});

/* ==========================================================================
   Boot
   ========================================================================== */

setFinish('matte');
selectColor(START_COLOR, { force: true });
updateBagUI();
