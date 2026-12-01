/* Loads each page from its own HTML file. Serve using a local HTTP server or GitHub Pages. */
document.addEventListener('contextmenu', event => event.preventDefault());

window.weddingReady = (async function () {
  const names = ['welcome', 'invitation', 'events', 'journey', 'venue', 'live'];
  const main = document.getElementById('main');
  try {
    const sections = await Promise.all(names.map(async name => {
      const response = await fetch(`pages/${name}.html`);
      if (!response.ok) throw new Error(`${name}.html: HTTP ${response.status}`);
      return response.text();
    }));
    main.innerHTML = sections.join('\n');
    applyWeddingDetails();
    window.setupEvents(); window.setupGallery(); window.setupLivestream();
    setupPageNavigation(main);
    document.addEventListener('click', showGoldenGlitter);
  } catch (error) {
    main.innerHTML = '<div class="loading-message"><h2>Unable to load invitation pages</h2><p>Run the included preview server (see README.md) or deploy to GitHub Pages. Opening index.html directly with file:// does not support HTML fragments in most browsers.</p></div>';
    console.error('Website load failed:', error);
  }
})();
function showGoldenGlitter() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const shower = document.createElement('div');
  shower.className = 'glitter-shower';
  shower.setAttribute('aria-hidden', 'true');
  if (typeof shower.showPopover === 'function') shower.popover = 'manual';
  for (let index = 0; index < 96; index++) {
    const sparkle = document.createElement('span');
    sparkle.className = 'glitter-sparkle';
    sparkle.style.setProperty('--left', `${Math.random() * 100}%`);
    sparkle.style.setProperty('--size', `${5 + Math.random() * 8}px`);
    sparkle.style.setProperty('--drift', `${Math.random() * 100 - 50}px`);
    sparkle.style.setProperty('--duration', `${1500 + Math.random() * 700}ms`);
    sparkle.style.setProperty('--delay', `${Math.random() * 300}ms`);
    shower.append(sparkle);
  }
  document.body.append(shower);
  shower.showPopover?.();
  setTimeout(() => shower.remove(), 2550);
}

function setupPageNavigation(main) {
  const pages = Array.from(main.querySelectorAll('.section'));
  const navigation = document.querySelectorAll('.site-header nav a');
  let activePage;

  function fitPage() {
    if (!activePage || activePage.id === 'welcome') return;

    const frame = activePage.querySelector('.frame');
    frame.style.removeProperty('--page-scale');
    const { paddingTop, paddingBottom } = getComputedStyle(activePage);
    const availableHeight = activePage.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
    const frameHeight = frame.offsetHeight;
    if (availableHeight > 0 && frameHeight > availableHeight) {
      frame.style.setProperty('--page-scale', (availableHeight - 1) / frameHeight);
    }
  }

  function openPage(moveFocus) {
    const page = pages.find(section => `#${section.id}` === location.hash) ?? pages[0];
    activePage = page;
    document.body.classList.toggle('welcome-open', page.id === 'welcome');
    for (const section of pages) {
      section.hidden = section !== page;
      section.classList.toggle('section-entering', section === page);
    }
    for (const link of navigation) {
      if (link.hash === `#${page.id}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    fitPage();
    if (moveFocus) {
      const heading = page.querySelector('h1, h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  openPage(false);
  window.addEventListener('hashchange', () => openPage(true));
  if ('ResizeObserver' in window) new ResizeObserver(fitPage).observe(main);
  else window.addEventListener('resize', fitPage);
  document.fonts?.ready.then(fitPage);
}

function applyWeddingDetails() {
  const c = window.WEDDING_CONFIG, w = c.wedding;
  const text = (selector, value) => { document.querySelectorAll(selector).forEach(el => el.textContent = value) };
  text('.brand b', `${c.couple.bride} & ${c.couple.groom}`);
  text('#welcomeBride', c.couple.bride);
  text('#welcomeGroom', c.couple.groom);
  text('#invitation .couple', `${c.couple.bride} & ${c.couple.groom}`);
  text('#welcome .date', w.dateLabel.toUpperCase());
  const ceremony = document.querySelector('#invitation .ceremony');
  if (ceremony) ceremony.innerHTML = `${escapeHTML(w.dateLabel)}<br><strong>${escapeHTML(w.time)}</strong>`;
  const ceremonyVenue = document.querySelectorAll('#invitation .ceremony')[1];
  if (ceremonyVenue) ceremonyVenue.textContent = `${w.venue} · Rajahmundry`;
  const venue = document.querySelector('#venue h3'); if (venue) venue.textContent = w.venue;
  const venueParas = document.querySelectorAll('#venue .extra-frame > p');
  if (venueParas[1]) venueParas[1].textContent = w.address;
  if (venueParas[2]) venueParas[2].innerHTML = `<strong>${escapeHTML(w.dateLabel)}</strong><br>Wedding ceremony · ${escapeHTML(w.time)}<br>Lunch · ${escapeHTML(w.lunch)}`;
  const maps = document.querySelector('#venue a[target="_blank"]'); if (maps) maps.href = w.mapsURL;
  const liveDate = document.querySelector('#live .extra-frame > p strong'); if (liveDate) liveDate.textContent = `${w.dateLabel} · ${w.time}`;
  const liveCouple = document.querySelector('#live .extra-frame > p:not(.section-kicker):not(.note)'); if (liveCouple) liveCouple.textContent = `${c.couple.bride} & ${c.couple.groom}`;
}
function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
