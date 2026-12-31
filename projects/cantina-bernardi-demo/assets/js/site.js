(()=>{const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];const header=$('.site-header');const onScroll=()=>header&&header.classList.toggle('scrolled',scrollY>30);addEventListener('scroll',onScroll,{passive:true});onScroll();const menu=$('.mobile-menu'),toggle=$('.menu-toggle'),close=$('.menu-close');function setMenu(open){if(!menu)return;menu.classList.toggle('open',open);menu.setAttribute('aria-hidden',String(!open));document.body.classList.toggle('menu-open',open);toggle?.setAttribute('aria-expanded',String(open));}toggle?.addEventListener('click',()=>setMenu(true));close?.addEventListener('click',()=>setMenu(false));menu?.addEventListener('click',e=>{if(e.target===menu||e.target.closest('a'))setMenu(false)});addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);$$('.nav-dropdown.open').forEach(d=>{d.classList.remove('open');d.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded','false')})}});$$('.nav-dropdown-toggle').forEach(btn=>btn.addEventListener('click',e=>{e.stopPropagation();const d=btn.closest('.nav-dropdown'),open=!d.classList.contains('open');$$('.nav-dropdown.open').forEach(x=>{x.classList.remove('open');x.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded','false')});d.classList.toggle('open',open);btn.setAttribute('aria-expanded',String(open))}));addEventListener('click',()=>{$$('.nav-dropdown.open').forEach(d=>{d.classList.remove('open');d.querySelector('.nav-dropdown-toggle')?.setAttribute('aria-expanded','false')})});$$('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{$$('[data-filter]').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;$$('.wine-card').forEach(card=>card.hidden=f!=='Tutti'&&card.dataset.category!==f)}));const year=$('[data-year]');if(year)year.textContent=new Date().getFullYear();const cookie=$('.cookie');if(cookie&&!localStorage.getItem('bernardi_cookie_choice'))setTimeout(()=>cookie.classList.add('show'),500);$$('[data-cookie]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.cookie==='manage'){localStorage.removeItem('bernardi_cookie_choice');cookie?.classList.add('show');return;}localStorage.setItem('bernardi_cookie_choice',b.dataset.cookie);cookie?.classList.remove('show')}));$$('[data-demo-form]').forEach(form=>form.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(form),obj=Object.fromEntries(fd.entries());obj.type=form.dataset.demoForm;obj.created_at=new Date().toISOString();obj.status='nuova';const cfg=window.CANTINA_CONFIG||{};let saved=false;if(cfg.supabaseUrl&&cfg.supabaseAnonKey){try{const r=await fetch(cfg.supabaseUrl+'/rest/v1/inquiries',{method:'POST',headers:{apikey:cfg.supabaseAnonKey,Authorization:'Bearer '+cfg.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({type:obj.type,nome:obj.nome||null,cognome:obj.cognome||null,email:obj.email,telefono:obj.telefono||null,payload:obj})});saved=r.ok;}catch(_){}}if(!saved){const list=JSON.parse(localStorage.getItem('bernardi_demo_requests')||'[]');list.unshift(obj);localStorage.setItem('bernardi_demo_requests',JSON.stringify(list));}form.reset();const status=$('.form-status',form);if(status){status.textContent='La richiesta è stata inviata. La cantina ti contatterà per confermare disponibilità e dettagli.';status.classList.add('show');}toast('Richiesta registrata');}));$$('[data-map-load]').forEach(b=>b.addEventListener('click',()=>window.open(b.dataset.mapLoad,'_blank','noopener')));function toast(t){let el=$('.toast');if(!el){el=document.createElement('div');el.className='toast';document.body.append(el)}el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}window.bernardiToast=toast;})();
// Editorial reveal system — progressively enhanced and disabled for reduced motion.
(()=>{
  if(document.body.classList.contains('sf-inspired'))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.documentElement.classList.add('js-reveal');
  const items=[...document.querySelectorAll('.editorial-v2 .section > *, .editorial-v2 .time-item, .editorial-v2 .wine-card')];
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target)}
  }),{threshold:.08,rootMargin:'0px 0px -7% 0px'});
  items.forEach((el,i)=>{el.style.transitionDelay=`${Math.min((i%4)*70,210)}ms`;io.observe(el)});
})();


// v2.0.0 — slow editorial motion system (no external dependency)
(()=>{
  const body=document.body;
  if(!body.classList.contains('sf-inspired'))return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce)document.documentElement.classList.add('sf-motion');

  const ready=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>body.classList.add('sf-ready')));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();

  const sections=[...document.querySelectorAll('[data-sf-section]')];
  if(!reduce && 'IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('sf-inview');io.unobserve(entry.target)}
    }),{threshold:.08,rootMargin:'0px 0px -10% 0px'});
    sections.forEach(section=>io.observe(section));
  }else sections.forEach(section=>section.classList.add('sf-inview'));

  const parallax=[...document.querySelectorAll('[data-sf-parallax]')];
  if(!reduce && parallax.length){
    let ticking=false;
    const render=()=>{
      const vh=innerHeight;
      parallax.forEach(el=>{
        const r=el.getBoundingClientRect();
        if(r.bottom<0||r.top>vh)return;
        const rate=parseFloat(el.dataset.sfParallax||'.06');
        const center=r.top+r.height/2-vh/2;
        const y=Math.max(-48,Math.min(48,-center*rate));
        el.style.setProperty('--sf-y',`${y.toFixed(2)}px`);
      });
      ticking=false;
    };
    const request=()=>{if(!ticking){requestAnimationFrame(render);ticking=true}};
    addEventListener('scroll',request,{passive:true});
    addEventListener('resize',request,{passive:true});
    render();
  }
})();


// v2.1.2 — local wine catalog bridge between admin and public site.
(()=>{
  const KEY='bernardi_demo_wines_v231';
  let wines=null;
  try{const raw=localStorage.getItem(KEY);if(raw)wines=JSON.parse(raw)}catch(_){wines=null}
  if(!Array.isArray(wines))return;

  const script=[...document.scripts].find(s=>/\/assets\/js\/site\.js(?:\?|$)/.test(s.src));
  if(!script)return;
  const root=new URL('../../',script.src);
  const esc=v=>String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
  const imageSrc=w=>w.imageData||new URL('assets/images/wines/'+(w.image||''),root).href;
  const detailHref=w=>w.custom
    ? new URL('vini/scheda/?slug='+encodeURIComponent(w.slug),root).href
    : new URL('vini/'+encodeURIComponent(w.slug)+'/',root).href;
  const tag=w=>[w.category,w.denomination].filter(Boolean).join(' · ');

  // Catalog page: the admin state becomes the visible catalog.
  const filters=document.querySelector('.filters');
  const catalogGrid=filters?.parentElement?.querySelector('.wine-grid');
  if(filters&&catalogGrid){
    const visible=wines.filter(w=>w.published!==false);
    catalogGrid.innerHTML=visible.map((w,i)=>`<a class="wine-card" data-category="${esc(w.category)}" href="${esc(detailHref(w))}"><div class="pic"><span aria-hidden="true" class="wine-no">${String(i+1).padStart(2,'0')}</span><img alt="${esc(w.name)}" loading="lazy" src="${esc(imageSrc(w))}"/></div><div class="copy"><span class="tag">${esc(tag(w))}</span><h3>${esc(w.name)}</h3><span aria-hidden="true" class="card-arrow">↗</span></div></a>`).join('');
    const countHeading=document.querySelector('.intro-grid h2');
    if(countHeading)countHeading.textContent=`${visible.length} etichette, un racconto del territorio.`;
    const active=document.querySelector('.filter.active')?.dataset.filter||'Tutti';
    [...catalogGrid.querySelectorAll('.wine-card')].forEach(card=>card.hidden=active!=='Tutti'&&card.dataset.category!==active);
  }

  // Existing static wine page: override public content with local admin edits.
  const pathParts=location.pathname.split('/').filter(Boolean);
  const isWineDetail=pathParts.includes('vini')&&pathParts.length>=2&&!filters;
  if(!isWineDetail)return;
  const isGeneric=pathParts[pathParts.length-1]==='scheda';
  const slug=isGeneric?new URLSearchParams(location.search).get('slug'):pathParts[pathParts.length-1];
  if(!slug)return;
  const w=wines.find(x=>x.slug===slug);
  if(!w||w.published===false){
    location.replace(new URL('vini/',root).href);
    return;
  }
  const hero=document.querySelector('.page-hero');
  const h1=hero?.querySelector('h1');
  const heroEyebrow=hero?.querySelector('.eyebrow');
  const detail=document.querySelector('.wine-detail');
  const h2=detail?.querySelector('h2');
  const lead=detail?.querySelector('.lead');
  const img=detail?.querySelector('.bottle img');
  if(h1)h1.textContent=w.name||'';
  if(heroEyebrow)heroEyebrow.textContent=tag(w);
  if(h2)h2.textContent=w.name||'';
  if(lead)lead.textContent=w.denomination||w.shortDescription||'';
  if(img){img.src=imageSrc(w);img.alt=w.name||'Vino Cantina Bernardi'}
  if(detail){
    let desc=detail.querySelector('.wine-public-description');
    if(w.description||w.shortDescription){
      if(!desc){desc=document.createElement('p');desc.className='wine-public-description';lead?.after(desc)}
      desc.textContent=w.description||w.shortDescription;
    }else desc?.remove();
    const rows=[...detail.querySelectorAll('.data-row')];
    rows.forEach(row=>{
      const key=row.querySelector('dt')?.textContent.trim().toLowerCase();
      const dd=row.querySelector('dd');
      if(!dd)return;
      if(key==='categoria')dd.textContent=w.category||'—';
      if(key==='denominazione')dd.textContent=w.denomination||'—';
    });
  }
  document.title=(w.name||'Vino')+' | Cantina Bernardi';
})();
