(() => {
'use strict';
const qs=(s,r=document)=>r.querySelector(s),qsa=(s,r=document)=>[...r.querySelectorAll(s)];
const body=document.body,header=qs('.site-header'),panel=qs('.menu-panel'),toggle=qs('.menu-toggle'),close=qs('.menu-close'),toast=qs('.toast'),cursor=qs('.cursor'),progress=qs('.scroll-progress');
const menuLinks=qsa('.menu-panel__nav a');
const pageFile=location.pathname.split('/').filter(Boolean).pop()||'index.html';
if('scrollRestoration' in history) history.scrollRestoration='manual';
if(!location.hash){
  try{scrollTo({top:0,left:0,behavior:'auto'})}catch{}
}

const ensureServicesQrLinks=()=>{
  qsa('.nav-mega--services .nav-mega__links').forEach(box=>{
    if(qs('a[href*="dynamic-qr"]',box))return;
    const link=document.createElement('a');
    link.href='/dynamic-qr/';
    link.innerHTML='<strong>Dynamic QR</strong><span>QR dinamici con dashboard cliente e analytics.</span>';
    box.appendChild(link);
  });
  const accordion=qs('.service-accordion');
  if(accordion&&!qs('a[href*="dynamic-qr"]',accordion)){
    const line=document.createElement('a');
    line.className='service-line reveal in-view';
    line.dataset.preview='/assets/img/site/dynamic-qr.webp';
    line.href='/dynamic-qr/';
    line.innerHTML='<span>05</span><h3>Dynamic QR</h3><p>QR dinamici, dashboard clienti e analytics.</p><i>↗</i>';
    const flyout=qs('.service-flyout',accordion);
    accordion.insertBefore(line,flyout||null);
    line.addEventListener('mouseenter',()=>{const fly=qs('.service-flyout'),img=qs('#servicePreview');if(!fly||!img)return;img.src=line.dataset.preview;fly.classList.add('visible')});
    line.addEventListener('mousemove',e=>{const fly=qs('.service-flyout');if(fly){fly.style.left=`${Math.min(e.clientX+30,innerWidth-350)}px`;fly.style.top=`${Math.min(e.clientY-110,innerHeight-250)}px`}});
    line.addEventListener('mouseleave',()=>qs('.service-flyout')?.classList.remove('visible'));
  }
};
ensureServicesQrLinks();
menuLinks.forEach(link=>{
  let linkedFile='';
  try{linkedFile=new URL(link.getAttribute('href'),location.href).pathname.split('/').filter(Boolean).pop()||'index.html'}catch{}
  const current=linkedFile===pageFile;
  link.classList.toggle('is-current',current);
  if(current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
});
const showToast=m=>{if(!toast)return;toast.textContent=m;toast.classList.add('visible');clearTimeout(showToast.t);showToast.t=setTimeout(()=>toast.classList.remove('visible'),3200)};
const onScroll=()=>{header?.classList.toggle('scrolled',scrollY>20);if(progress){const h=document.documentElement.scrollHeight-innerHeight;progress.style.width=`${h?scrollY/h*100:0}%`;}};onScroll();addEventListener('scroll',onScroll,{passive:true});
const menuFocusables=()=>panel?qsa('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])',panel):[];
const openMenu=()=>{
  panel?.classList.add('open');
  panel?.setAttribute('aria-hidden','false');
  toggle?.setAttribute('aria-expanded','true');
  body.classList.add('menu-open');
  requestAnimationFrame(()=>close?.focus({preventScroll:true}));
};
const closeMenu=(restoreFocus=false)=>{
  const wasOpen=panel?.classList.contains('open');
  panel?.classList.remove('open');
  panel?.setAttribute('aria-hidden','true');
  toggle?.setAttribute('aria-expanded','false');
  body.classList.remove('menu-open');
  if(restoreFocus&&wasOpen)toggle?.focus({preventScroll:true});
};
toggle?.addEventListener('click',openMenu);
close?.addEventListener('click',()=>closeMenu(true));
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&panel?.classList.contains('open')){e.preventDefault();closeMenu(true);return}
  if(e.key!=='Tab'||!panel?.classList.contains('open'))return;
  const focusables=menuFocusables();
  if(!focusables.length)return;
  const first=focusables[0],last=focusables[focusables.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
const observer='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -5%'}):null;qsa('.reveal').forEach((el,i)=>{el.style.transitionDelay=`${Math.min(i%4,3)*55}ms`;observer?observer.observe(el):el.classList.add('in-view')});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const p=qs('[data-parallax] img');if(p){const update=()=>{const r=p.parentElement.getBoundingClientRect(),n=(innerHeight-r.top)/(innerHeight+r.height);p.style.transform=`translateY(${(n-.5)*35}px) scale(1.07)`};update();addEventListener('scroll',update,{passive:true})}}
qsa('[data-preview]').forEach(row=>{row.addEventListener('mouseenter',e=>{const fly=qs('.service-flyout'),img=qs('#servicePreview');if(!fly||!img)return;img.src=row.dataset.preview;fly.classList.add('visible')});row.addEventListener('mousemove',e=>{const fly=qs('.service-flyout');if(fly){fly.style.left=`${Math.min(e.clientX+30,innerWidth-350)}px`;fly.style.top=`${Math.min(e.clientY-110,innerHeight-250)}px`}});row.addEventListener('mouseleave',()=>qs('.service-flyout')?.classList.remove('visible'))});
qsa('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{qsa('[data-filter]').forEach(b=>b.classList.toggle('active',b===btn));const f=btn.dataset.filter;qsa('[data-category]').forEach(el=>{const ok=f==='all'||String(el.dataset.category).split(' ').includes(f);el.classList.toggle('hidden',!ok)})}));
qsa('[data-demo-notice]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();showToast('Contenuto dimostrativo: verrà collegato al progetto definitivo.')}));
if(cursor&&matchMedia('(pointer:fine)').matches){document.addEventListener('mousemove',e=>{cursor.style.left=`${e.clientX}px`;cursor.style.top=`${e.clientY}px`});qsa('[data-cursor]').forEach(el=>{el.addEventListener('mouseenter',()=>{cursor.classList.add('visible');qs('span',cursor).textContent=el.dataset.cursor||'Apri'});el.addEventListener('mouseleave',()=>cursor.classList.remove('visible'))})}
// Reliable page transitions and section navigation.
const wipe=qs('.page-wipe');
let navigationLocked=false;
const normalPath=path=>path.replace(/\/index\.html$/,'/').replace(/\/$/,'')||'/';
const findHashTarget=hash=>{if(!hash)return null;try{return document.getElementById(decodeURIComponent(hash.slice(1)))}catch{return null}};
const scrollToHash=(hash,behavior='auto')=>{const target=findHashTarget(hash);if(!target)return false;target.scrollIntoView({behavior,block:'start'});return true};
const releaseIncomingWipe=()=>{
  if(!wipe)return;
  const started=performance.now();
  let released=false;
  const finish=()=>{
    if(released)return;
    released=true;
    const wait=Math.max(0,420-(performance.now()-started));
    setTimeout(()=>{
      // Position the page while the transition still covers the screen.
      if(location.hash) scrollToHash(location.hash,'auto');
      else scrollTo({top:0,left:0,behavior:'auto'});
      onScroll();
      requestAnimationFrame(()=>requestAnimationFrame(()=>wipe.classList.add('is-ready')));
      setTimeout(()=>wipe.classList.remove('is-entering','is-ready','is-leaving'),780);
    },wait);
  };
  if(document.readyState==='complete')finish();
  else addEventListener('load',finish,{once:true});
  // A failed external image must never leave the interface permanently covered.
  setTimeout(finish,8000);
};
releaseIncomingWipe();
addEventListener('pageshow',e=>{if(e.persisted){navigationLocked=false;wipe?.classList.remove('is-leaving');releaseIncomingWipe()}});

const leaveFor=url=>{
  if(navigationLocked)return;
  navigationLocked=true;
  closeNavDropdowns();
  closeMenu();
  if(!wipe){location.href=url.href;return}
  wipe.classList.remove('is-entering','is-ready','active');
  void wipe.offsetWidth;
  wipe.classList.add('is-leaving');
  setTimeout(()=>location.href=url.href,520);
};

qsa('a[href]').forEach(a=>a.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download')||a.hasAttribute('data-demo-notice'))return;
  const h=a.getAttribute('href');
  if(!h||h.startsWith('mailto:')||h.startsWith('tel:')||h.startsWith('javascript:'))return;
  let url;try{url=new URL(h,location.href)}catch{return}
  if(url.origin!==location.origin)return;
  const samePage=normalPath(url.pathname)===normalPath(location.pathname);
  if(samePage&&url.hash){
    const target=findHashTarget(url.hash);
    if(!target)return;
    e.preventDefault();
    closeNavDropdowns();
    closeMenu();
    history.pushState(null,'',url.hash);
    scrollToHash(url.hash,'smooth');
    return;
  }
  if(samePage&&!url.hash)return;
  e.preventDefault();
  leaveFor(url);
}));

addEventListener('popstate',()=>{if(location.hash)scrollToHash(location.hash,'smooth')});
const requestedService=new URLSearchParams(location.search).get('service');
if(requestedService&&qs('#contactForm')){
  const mapping={'dynamic-qr':'Dynamic QR','dynamicqr':'Dynamic QR','qr':'Dynamic QR'};
  const value=mapping[requestedService.toLowerCase()]||requestedService;
  const target=qsa('input[type="radio"][name="service"]',qs('#contactForm')).find(input=>input.value.toLowerCase()===String(value).toLowerCase());
  if(target){target.checked=true;target.closest('.form-row')?.classList.remove('has-error');setTimeout(()=>target.closest('.service-option')?.scrollIntoView({behavior:'smooth',block:'center'}),350)}
}
const form=qs('#contactForm');if(form){
  const started=qs('#formStartedAt',form);if(started)started.value=String(Date.now());
  qsa('input[type="radio"]',form).forEach(r=>r.addEventListener('change',()=>{const row=r.closest('.form-row');row?.classList.remove('has-error');const er=row?.querySelector('.field-error');if(er)er.textContent='';qsa(`input[type="radio"][name="${r.name}"]`,form).forEach(i=>i.setAttribute('aria-invalid','false'))}));
  form.addEventListener('submit',async e=>{
    e.preventDefault();let valid=true;const checkedGroups=new Set();
    qsa('[required]',form).forEach(f=>{let ok=true,row=f.closest('.form-row')||f.parentElement;if(f.type==='radio'){if(checkedGroups.has(f.name))return;checkedGroups.add(f.name);const group=qsa(`input[type="radio"][name="${f.name}"]`,form);ok=group.some(i=>i.checked);group.forEach(i=>i.setAttribute('aria-invalid',String(!ok)))}else if(f.type==='checkbox'){ok=f.checked;f.setAttribute('aria-invalid',String(!ok))}else{const v=f.value.trim();ok=!!v&&(f.type!=='email'||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v));f.setAttribute('aria-invalid',String(!ok))}row?.classList.toggle('has-error',!ok);const er=row?.querySelector('.field-error');if(er)er.textContent=ok?'':f.type==='email'?'Inserisci un indirizzo email valido.':f.type==='checkbox'?'Devi accettare l’informativa privacy.':'Campo obbligatorio.';valid=valid&&ok});
    if(!valid)return;
    const config=window.ADOM_SUPABASE_CONFIG,feedback=qs('.form-feedback',form),button=qs('button[type="submit"]',form),label=qs('span',button),originalLabel=label?.textContent||'Invia la richiesta';
    if(!config?.functionsUrl||!config?.publishableKey){if(feedback){feedback.textContent='Configurazione del modulo non disponibile. Scrivi a info@adomagency.it.';feedback.classList.add('visible','error')}return}
    const d=new FormData(form),payload={full_name:d.get('name'),company:d.get('company'),email:d.get('email'),phone:d.get('phone'),requested_service:d.get('service'),message:d.get('message'),privacy_consent:d.get('privacy_consent')==='on',website_url:d.get('website_url'),form_started_at:Number(d.get('form_started_at')),source_page:location.pathname};
    button.disabled=true;button.setAttribute('aria-busy','true');if(label)label.textContent='Invio in corso…';feedback?.classList.remove('visible','error');
    try{
      const response=await fetch(`${config.functionsUrl}/submit-contact`,{method:'POST',headers:{'Content-Type':'application/json','apikey':config.publishableKey},body:JSON.stringify(payload)}),result=await response.json().catch(()=>({}));
      if(!response.ok||!result.ok)throw new Error(result.error||'Invio non riuscito. Riprova tra poco.');
      form.reset();if(started)started.value=String(Date.now());if(feedback){feedback.textContent='Richiesta inviata. Ti ricontatteremo dopo averla esaminata.';feedback.classList.add('visible')}showToast('Richiesta inviata correttamente.');
    }catch(error){console.error(error);if(feedback){feedback.textContent=error.message||'Invio non riuscito. Scrivi a info@adomagency.it.';feedback.classList.add('visible','error')}showToast('Invio non riuscito. Controlla la connessione.');
    }finally{button.disabled=false;button.removeAttribute('aria-busy');if(label)label.textContent=originalLabel}
  });
}
const year=qs('[data-current-year]');if(year)year.textContent=new Date().getFullYear();

// Floating header dropdowns
const navEntries=qsa('[data-nav-entry]'),navBackdrop=qs('.nav-backdrop');
let navCloseTimer;
const closeNavDropdowns=()=>{
  clearTimeout(navCloseTimer);
  navEntries.forEach(entry=>{
    entry.classList.remove('is-open');
    qs('.nav-mega',entry)?.setAttribute('aria-hidden','true');
  });
  body.classList.remove('nav-dropdown-open');
};
const openNavDropdown=entry=>{
  clearTimeout(navCloseTimer);
  navEntries.forEach(other=>{
    const open=other===entry;
    other.classList.toggle('is-open',open);
    qs('.nav-mega',other)?.setAttribute('aria-hidden',String(!open));
  });
  body.classList.add('nav-dropdown-open');
};
navEntries.forEach(entry=>{
  entry.addEventListener('mouseenter',()=>openNavDropdown(entry));
  entry.addEventListener('mouseleave',()=>{navCloseTimer=setTimeout(closeNavDropdowns,120)});
  entry.addEventListener('focusin',()=>openNavDropdown(entry));
  entry.addEventListener('focusout',e=>{if(!entry.contains(e.relatedTarget)) navCloseTimer=setTimeout(closeNavDropdowns,80)});
});
navBackdrop?.addEventListener('click',closeNavDropdowns);
addEventListener('scroll',()=>{if(scrollY<4||scrollY>4) closeNavDropdowns()},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape') closeNavDropdowns()});


})();