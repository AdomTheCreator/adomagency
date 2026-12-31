(() => {
  'use strict';


  // Apply the active navigation state from one canonical header shared by every page.
  const currentFile = (() => {
    const file = window.location.pathname.split('/').pop();
    return file || 'index.html';
  })();
  const normalizeHref = value => {
    try {
      return new URL(value, window.location.href).pathname.split('/').pop() || 'index.html';
    } catch (_) {
      return value;
    }
  };
  const productPages = new Set([
    'prodotti.html','tubi.html','raccordi.html','pistole-di-scarico.html',
    'ricambi-per-pompe-contalitri-e-bracci-di-carico.html',
    'attrezzature-per-depositi-e-autobotti.html'
  ]);
  const plantPages = new Set(['impianti-autobotti.html','impianti-stoccaggio.html']);
  const inspectionPages = new Set([
    'organismo-ispezione.html','documentazione-organismo-ispezione.html','reclami-ricorsi.html'
  ]);

  document.querySelectorAll('.desktop-nav a, .mobile-menu nav a').forEach(link => {
    const isCurrent = normalizeHref(link.getAttribute('href') || '') === currentFile;
    link.classList.toggle('is-active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const desktopGroups = document.querySelectorAll('.desktop-nav .nav-group');
  desktopGroups.forEach(group => group.querySelector('.nav-trigger')?.classList.remove('is-active'));
  if (plantPages.has(currentFile)) desktopGroups[0]?.querySelector('.nav-trigger')?.classList.add('is-active');
  if (productPages.has(currentFile)) desktopGroups[1]?.querySelector('.nav-trigger')?.classList.add('is-active');
  if (inspectionPages.has(currentFile)) desktopGroups[2]?.querySelector('.nav-trigger')?.classList.add('is-active');

  document.querySelectorAll('.mobile-nav-group').forEach(group => {
    const containsCurrent = [...group.querySelectorAll('a')].some(link => normalizeHref(link.getAttribute('href') || '') === currentFile);
    group.open = containsCurrent;
  });

  const body = document.body;
  const toggle = document.querySelector('.menu-toggle');
  const closeBtn = document.querySelector('.menu-close');
  const menu = document.querySelector('.mobile-menu');
  const backdrop = document.querySelector('[data-menu-backdrop]');

  // Keep the mobile overlay outside the sticky header. This avoids
  // fixed-position rendering bugs on iOS/Safari caused by backdrop filters.
  if (backdrop && backdrop.parentElement !== body) body.appendChild(backdrop);
  if (menu && menu.parentElement !== body) body.appendChild(menu);

  const setMenuState = (isOpen) => {
    body.classList.toggle('menu-open', isOpen);
    document.documentElement.classList.toggle('menu-open', isOpen);
    toggle?.setAttribute('aria-expanded', String(isOpen));
    menu?.setAttribute('aria-hidden', String(!isOpen));
  };

  const openMenu = () => {
    if (!menu || !toggle) return;
    setMenuState(true);
    closeBtn?.focus();
  };
  const closeMenu = () => {
    if (!menu || !toggle) return;
    setMenuState(false);
    toggle.focus();
  };
  toggle?.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && body.classList.contains('menu-open')) closeMenu();
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    setMenuState(false);
  }));



  // Mobile accordion: keep only one section open at a time.
  menu?.querySelectorAll('.mobile-nav-group').forEach(group => {
    group.addEventListener('toggle', () => {
      if (!group.open) return;
      menu.querySelectorAll('.mobile-nav-group').forEach(other => {
        if (other !== group) other.open = false;
      });
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && body.classList.contains('menu-open')) closeMenu();
  });

  document.querySelectorAll('.nav-trigger').forEach(button => {
    button.addEventListener('click', event => {
      event.stopPropagation();
      const expanded = button.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.nav-trigger').forEach(other => other.setAttribute('aria-expanded', 'false'));
      button.setAttribute('aria-expanded', String(!expanded));
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.nav-trigger').forEach(button => button.setAttribute('aria-expanded', 'false'));
  });

  document.querySelectorAll('[data-current-year]').forEach(element => {
    element.textContent = String(new Date().getFullYear());
  });

  const consentKey = 'faca-cookie-consent';
  const banner = document.querySelector('[data-cookie-banner]');
  const dialog = document.querySelector('[data-cookie-dialog]');
  try {
    if (!localStorage.getItem(consentKey) && banner) banner.hidden = false;
  } catch (_) {
    if (banner) banner.hidden = false;
  }
  const saveConsent = () => {
    try { localStorage.setItem(consentKey, 'technical-only'); } catch (_) {}
    if (banner) banner.hidden = true;
  };
  document.querySelector('[data-cookie-accept]')?.addEventListener('click', saveConsent);
  document.querySelector('[data-cookie-save]')?.addEventListener('click', saveConsent);
  document.querySelectorAll('[data-cookie-settings]').forEach(button => button.addEventListener('click', () => {
    if (typeof dialog?.showModal === 'function') dialog.showModal();
  }));

  document.querySelectorAll('[data-static-form]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const status = form.querySelector('.form-status');
      form.querySelectorAll('input,select,textarea').forEach(element => element.dataset.touched = 'true');
      if (!form.checkValidity()) {
        status.textContent = 'Controlla i campi obbligatori e il formato dell’email.';
        status.className = 'form-status error';
        form.querySelector(':invalid')?.focus();
        return;
      }
      const data = new FormData(form);
      const topic = String(data.get('topic') || 'Richiesta dal sito');
      const target = topic.toLowerCase().includes('fa.ca. lab') ? 'laboratorio@facasnc.it' : 'info@facasnc.it';
      const lines = [
        `Nome e cognome: ${data.get('name') || ''}`,
        `Azienda: ${data.get('company') || ''}`,
        `Email: ${data.get('email') || ''}`,
        `Telefono: ${data.get('phone') || ''}`,
        `Area di interesse: ${topic}`,
        '',
        String(data.get('message') || '')
      ];
      const mailto = `mailto:${target}?subject=${encodeURIComponent('Richiesta dal sito - ' + topic)}&body=${encodeURIComponent(lines.join('\n'))}`;
      status.textContent = 'Si apre il programma di posta per completare l’invio.';
      status.className = 'form-status success';
      window.location.href = mailto;
    });
  });
})();
