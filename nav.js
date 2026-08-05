// Forward Africa – shared dropdown logic used on every page
function toggleDropdown() {
  const btn  = document.getElementById('regionBtn');
  const menu = document.getElementById('regionMenu');
  if (!btn || !menu) return;
  btn.classList.toggle('open');
  menu.classList.toggle('open');
}
document.addEventListener('DOMContentLoaded', () => {
  // Close dropdown on outside click
  document.addEventListener('click', e => {
    const dd = document.querySelector('.nav-dropdown');
    if (dd && !dd.contains(e.target)) {
      const btn  = document.getElementById('regionBtn');
      const menu = document.getElementById('regionMenu');
      if (btn)  btn.classList.remove('open');
      if (menu) menu.classList.remove('open');
    }
  });
  // Highlight active region link in dropdown
  const path = window.location.pathname;
  document.querySelectorAll('.dropdown-menu a').forEach(a => {
    if (a.getAttribute('href') && path.includes(a.getAttribute('href').replace('../',''))) {
      a.style.background = '#FFF8F4';
      a.style.fontWeight  = '700';
    }
  });
});
