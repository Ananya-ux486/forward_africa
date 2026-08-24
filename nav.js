// Forward Africa – shared nav logic (dropdown + hamburger mobile menu)

function toggleDropdown() {
  const btn  = document.getElementById('regionBtn');
  const menu = document.getElementById('regionMenu');
  if (!btn || !menu) return;
  btn.classList.toggle('open');
  menu.classList.toggle('open');
}

function openMobileNav() {
  const drawer  = document.getElementById('mobileNavDrawer');
  const overlay = document.getElementById('mobileNavOverlay');
  const burger  = document.getElementById('hamburgerBtn');
  if (drawer)  { drawer.classList.add('open');  drawer.style.display = 'flex'; }
  if (overlay) { overlay.classList.add('open'); }
  if (burger)  burger.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
  const drawer  = document.getElementById('mobileNavDrawer');
  const overlay = document.getElementById('mobileNavOverlay');
  const burger  = document.getElementById('hamburgerBtn');
  if (drawer)  drawer.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
  if (burger)  burger.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', () => {

  // ── Desktop dropdown: close on outside click ──────────────
  document.addEventListener('click', e => {
    const dd = document.querySelector('.nav-dropdown');
    if (dd && !dd.contains(e.target)) {
      const btn  = document.getElementById('regionBtn');
      const menu = document.getElementById('regionMenu');
      if (btn)  btn.classList.remove('open');
      if (menu) menu.classList.remove('open');
    }
  });

  // ── Highlight active region link in dropdown ──────────────
  const path = window.location.pathname;
  document.querySelectorAll('.dropdown-menu a').forEach(a => {
    if (a.getAttribute('href') && path.includes(a.getAttribute('href').replace('../', ''))) {
      a.style.background = '#FFF8F4';
      a.style.fontWeight  = '700';
    }
  });

  // ── Hamburger button click ─────────────────────────────────
  const burger = document.getElementById('hamburgerBtn');
  if (burger) burger.addEventListener('click', openMobileNav);

  // ── Overlay click closes drawer ────────────────────────────
  const overlay = document.getElementById('mobileNavOverlay');
  if (overlay) overlay.addEventListener('click', closeMobileNav);

  // ── Close button inside drawer ────────────────────────────
  const closeBtn = document.getElementById('mobileNavClose');
  if (closeBtn) closeBtn.addEventListener('click', closeMobileNav);

  // ── Close drawer when a link inside it is clicked ─────────
  const drawer = document.getElementById('mobileNavDrawer');
  if (drawer) {
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', closeMobileNav);
    });
  }

  // ── Close on resize to desktop width ──────────────────────
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) closeMobileNav();
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

});
