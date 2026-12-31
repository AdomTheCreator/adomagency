(() => {
  const header = document.querySelector('.site-header');
  const button = document.querySelector('.menu-button');
  const desktop = document.querySelector('.desktop-nav');
  if (button && desktop) {
    button.addEventListener('click', () => {
      let mobile = document.getElementById('mobile-menu');
      const open = button.getAttribute('aria-expanded') === 'true';
      if (open) {
        mobile?.remove();
        button.setAttribute('aria-expanded', 'false');
        const icon = button.querySelector('b'); if (icon) icon.textContent = '☰';
        return;
      }
      mobile = document.createElement('nav');
      mobile.id = 'mobile-menu'; mobile.className = 'mobile-nav'; mobile.setAttribute('aria-label','Menu');
      mobile.innerHTML = desktop.innerHTML;
      header?.appendChild(mobile);
      button.setAttribute('aria-expanded', 'true');
      const icon = button.querySelector('b'); if (icon) icon.textContent = '×';
      mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        mobile.remove(); button.setAttribute('aria-expanded','false'); if (icon) icon.textContent='☰';
      }));
    });
  }
  const cookie = document.querySelector('.cookie-banner');
  const accept = cookie?.querySelector('button');
  if (localStorage.getItem('bdr-cookie-choice') === 'accepted') cookie?.remove();
  accept?.addEventListener('click', () => { localStorage.setItem('bdr-cookie-choice','accepted'); cookie?.remove(); });
  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 40);
  updateHeader(); addEventListener('scroll', updateHeader, {passive:true});
})();