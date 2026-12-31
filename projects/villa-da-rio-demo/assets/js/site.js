
(() => {
  const q=(s,c=document)=>c.querySelector(s), qa=(s,c=document)=>[...c.querySelectorAll(s)];
  const header=q('.site-header');
  const updateHeader=()=>header?.classList.toggle('is-scrolled',scrollY>28);
  updateHeader(); addEventListener('scroll',updateHeader,{passive:true});

  const menu=q('.mobile-menu'), openBtn=q('.menu-toggle'), closeBtn=q('.menu-close'), backdrop=q('.mobile-menu__backdrop');
  const closeMenu=()=>{menu?.classList.remove('is-open');document.body.classList.remove('menu-open');openBtn?.setAttribute('aria-expanded','false');};
  const openMenu=()=>{menu?.classList.add('is-open');document.body.classList.add('menu-open');openBtn?.setAttribute('aria-expanded','true');closeBtn?.focus();};
  openBtn?.addEventListener('click',openMenu); closeBtn?.addEventListener('click',closeMenu); backdrop?.addEventListener('click',closeMenu); qa('.mobile-nav a').forEach(a=>a.addEventListener('click',closeMenu));
  addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeLightbox();closeCookiePanel();}});

  const reveals=qa('.reveal');
  if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}}),{threshold:.12});reveals.forEach(el=>io.observe(el));}else reveals.forEach(el=>el.classList.add('is-visible'));

  const filterButtons=qa('.filter-button'), galleryItems=qa('.gallery-item');
  filterButtons.forEach(btn=>btn.addEventListener('click',()=>{filterButtons.forEach(b=>b.classList.remove('is-active'));btn.classList.add('is-active');const f=btn.dataset.filter;galleryItems.forEach(item=>item.hidden=f!=='all'&&item.dataset.category!==f);}));

  const lightbox=q('.lightbox'), lightboxImg=q('.lightbox__figure img'), counter=q('.lightbox__counter');
  let visibleGallery=[], current=0;
  function openLightbox(index){visibleGallery=galleryItems.filter(i=>!i.hidden);current=index;renderLightbox();lightbox?.classList.add('is-open');document.body.classList.add('lightbox-open');q('.lightbox__close')?.focus();}
  function renderLightbox(){if(!visibleGallery.length)return;const img=q('img',visibleGallery[current]);lightboxImg.src=img.dataset.full||img.src;lightboxImg.alt=img.alt;counter.textContent=`${current+1} / ${visibleGallery.length}`;}
  function closeLightbox(){lightbox?.classList.remove('is-open');document.body.classList.remove('lightbox-open');lightboxImg?.removeAttribute('src');}
  function moveLightbox(delta){if(!visibleGallery.length)return;current=(current+delta+visibleGallery.length)%visibleGallery.length;renderLightbox();}
  galleryItems.forEach(item=>item.addEventListener('click',()=>openLightbox(galleryItems.filter(i=>!i.hidden).indexOf(item))));
  q('.lightbox__close')?.addEventListener('click',closeLightbox);q('.lightbox__prev')?.addEventListener('click',()=>moveLightbox(-1));q('.lightbox__next')?.addEventListener('click',()=>moveLightbox(1));
  lightbox?.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox()});
  addEventListener('keydown',e=>{if(!lightbox?.classList.contains('is-open'))return;if(e.key==='ArrowLeft')moveLightbox(-1);if(e.key==='ArrowRight')moveLightbox(1)});

  const cookieKey='vdr_cookie_preferences_v1';
  const banner=q('.cookie-banner'), panel=q('.cookie-panel'), externalToggle=q('#external-services');
  const getPrefs=()=>{try{return JSON.parse(localStorage.getItem(cookieKey))}catch{return null}};
  const setPrefs=p=>{localStorage.setItem(cookieKey,JSON.stringify(p));banner?.classList.remove('is-visible');panel?.classList.remove('is-open')};
  const openCookiePanel=()=>{panel?.classList.add('is-open');const p=getPrefs();if(externalToggle)externalToggle.checked=!!p?.external};
  const closeCookiePanel=()=>panel?.classList.remove('is-open');
  if(!getPrefs())banner?.classList.add('is-visible');
  q('[data-cookie-accept]')?.addEventListener('click',()=>setPrefs({essential:true,external:true}));
  q('[data-cookie-reject]')?.addEventListener('click',()=>setPrefs({essential:true,external:false}));
  qa('[data-cookie-settings]').forEach(b=>b.addEventListener('click',openCookiePanel));
  q('[data-cookie-save]')?.addEventListener('click',()=>setPrefs({essential:true,external:!!externalToggle?.checked}));
  q('[data-cookie-close]')?.addEventListener('click',closeCookiePanel);panel?.addEventListener('click',e=>{if(e.target===panel)closeCookiePanel()});

  const mapShell=q('[data-map-shell]');
  function loadMap(){if(!mapShell)return;mapShell.innerHTML='<iframe title="Mappa di Villa Da Rio" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Via+Tintoretto+18,+35020+Ponte+San+Nicol%C3%B2+PD&output=embed"></iframe>';}
  q('[data-load-map]')?.addEventListener('click',()=>{const p=getPrefs();if(p?.external){loadMap()}else{openCookiePanel();const note=q('[data-map-note]');if(note)note.textContent='Attiva “Servizi esterni” e salva le preferenze, poi premi nuovamente il pulsante.';}});

  qa('form[data-contact-form]').forEach(form=>form.addEventListener('submit',async e=>{
    e.preventDefault();const status=q('.form-status',form),submit=q('button[type="submit"]',form);status.textContent='Invio in corso…';status.dataset.state='';submit.disabled=true;
    const data=Object.fromEntries(new FormData(form));
    try{
      const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const payload=await res.json().catch(()=>({}));
      if(!res.ok)throw new Error(payload.message||'Servizio email non configurato');
      form.reset();status.textContent='Richiesta inviata correttamente. Verrai ricontattato appena possibile.';status.dataset.state='success';
    }catch(err){
      const subject=encodeURIComponent(`Richiesta dal sito Villa Da Rio — ${data.eventType||'Informazioni'}`);
      const body=encodeURIComponent(`Nome: ${data.firstName||''} ${data.lastName||''}\nEmail: ${data.email||''}\nTelefono: ${data.phone||''}\nTipologia: ${data.eventType||''}\nData indicativa: ${data.date||''}\nOspiti indicativi: ${data.guests||''}\n\nMessaggio:\n${data.message||''}`);
      status.innerHTML=`Il servizio di invio automatico non è ancora configurato. <a class="text-link" href="mailto:anastasianariuzzi@hotmail.it?subject=${subject}&body=${body}">Apri l’email già compilata</a>.`;
      status.dataset.state='error';
    }finally{submit.disabled=false}
  }));

  q('[data-year]')?.replaceChildren(document.createTextNode(new Date().getFullYear()));
})();
