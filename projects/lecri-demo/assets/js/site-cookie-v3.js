
(()=>{'use strict';
const D=window.LECRI_DATA||{trips:[],admin:{}};const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}};const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v==null?'Su richiesta':new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v);
const fmt=v=>{if(!v)return'Da definire';let d=new Date(v+'T12:00:00');return new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'short',year:'numeric'}).format(d)};
const overrides=()=>read('lecri_trip_overrides',{});const customTrips=()=>read('lecri_custom_trips',[]);const deletedTrips=()=>new Set(read('lecri_deleted_trip_slugs',[]));const trips=()=>{const o=overrides(),del=deletedTrips();return [...D.trips.filter(t=>!del.has(t.slug)).map(t=>({...t,...(o[t.slug]||{})})),...customTrips().filter(t=>!del.has(t.slug))]};const imageSrc=(t,size=800,prefix='assets/images/')=>t.imageData||`${prefix}${t.image||'hero'}-${size}.webp`;const isBaseTrip=slug=>D.trips.some(t=>t.slug===slug);
function menu(){let b=$('[data-menu-toggle]'),m=$('[data-mobile-menu]');if(!b||!m)return;let close=()=>{m.classList.remove('open');document.body.classList.remove('no-scroll');b.setAttribute('aria-expanded','false')};b.onclick=()=>{let o=!m.classList.contains('open');m.classList.toggle('open',o);document.body.classList.toggle('no-scroll',o);b.setAttribute('aria-expanded',String(o))};m.onclick=e=>{if(e.target===m)close()};$$('a',m).forEach(a=>a.onclick=close);document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}
function forms(){$$('form[data-request]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();if(!f.reportValidity())return;let list=read('lecri_requests',[]);list.unshift({...Object.fromEntries(new FormData(f).entries()),id:'r'+Date.now(),createdAt:new Date().toISOString(),status:'Nuova',source:f.dataset.request,page:location.pathname});write('lecri_requests',list);f.reset();$('.form-message',f)?.classList.add('show')}))}
function cookies(){
const key='lecri_cookie_preferences';
const banner=$('[data-cookie-banner]');
const modal=$('[data-cookie-modal]');
if(!banner||!modal)return;
let previousFocus=null;
let memoryPreferences=null;
const fallbackDefaults={necessary:true,preferences:false,analytics:false,marketing:false};
const storage={
 get(){
  if(memoryPreferences)return memoryPreferences;
  try{const raw=localStorage.getItem(key);if(raw)return JSON.parse(raw)}catch(e){}
  try{const match=document.cookie.split('; ').find(row=>row.startsWith(key+'='));if(match)return JSON.parse(decodeURIComponent(match.split('=').slice(1).join('=')))}catch(e){}
  return null;
 },
 set(value){
  memoryPreferences=value;
  const raw=JSON.stringify(value);
  try{localStorage.setItem(key,raw)}catch(e){}
  try{document.cookie=`${key}=${encodeURIComponent(raw)}; Path=/; Max-Age=31536000; SameSite=Lax`}catch(e){}
 }
};
const setBannerVisible=visible=>{banner.hidden=!visible;banner.classList.toggle('is-hidden',!visible);banner.setAttribute('aria-hidden',String(!visible))};
const fillControls=prefs=>['preferences','analytics','marketing'].forEach(name=>{const input=$(`[name="${name}"]`,modal);if(input)input.checked=!!prefs[name]});
const open=()=>{
 previousFocus=document.activeElement;
 fillControls(storage.get()||fallbackDefaults);
 modal.hidden=false;
 modal.classList.add('open');
 modal.setAttribute('aria-hidden','false');
 document.body.classList.add('no-scroll');
 requestAnimationFrame(()=>($('[data-cookie-close]',modal)||$('[data-cookie-save]',modal))?.focus());
};
const close=()=>{
 modal.classList.remove('open');
 modal.setAttribute('aria-hidden','true');
 modal.hidden=true;
 document.body.classList.remove('no-scroll');
 previousFocus?.focus?.();
};
const save=prefs=>{
 const normalized={necessary:true,preferences:!!prefs.preferences,analytics:!!prefs.analytics,marketing:!!prefs.marketing};
 setBannerVisible(false);
 close();
 storage.set(normalized);
 document.dispatchEvent(new CustomEvent('lecri:cookie-consent',{detail:normalized}));
};
const current=storage.get();
setBannerVisible(!current);
modal.hidden=true;
modal.setAttribute('aria-hidden','true');
document.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-cookie-open],[data-cookie-close],[data-cookie-all],[data-cookie-reject],[data-cookie-save]');
 if(!trigger)return;
 event.preventDefault();
 event.stopPropagation();
 if(trigger.matches('[data-cookie-open]'))return open();
 if(trigger.matches('[data-cookie-close]'))return close();
 if(trigger.matches('[data-cookie-all]'))return save({preferences:true,analytics:true,marketing:true});
 if(trigger.matches('[data-cookie-reject]'))return save(fallbackDefaults);
 if(trigger.matches('[data-cookie-save]'))return save({
  preferences:!!$('[name="preferences"]',modal)?.checked,
  analytics:!!$('[name="analytics"]',modal)?.checked,
  marketing:!!$('[name="marketing"]',modal)?.checked
 });
});
modal.addEventListener('click',event=>{if(event.target===modal)close()});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&modal.classList.contains('open'))close();
 if(event.key==='Tab'&&modal.classList.contains('open')){
  const focusable=$$('button:not([disabled]),input:not([disabled]),a[href]',modal).filter(el=>!el.hidden);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
 }
});
}
function catalog(){let grid=$('[data-catalog-grid]');if(!grid)return;let q=$('#filter-q'),type=$('#filter-type'),area=$('#filter-area'),price=$('#filter-price'),reset=$('#filter-reset'),count=$('[data-count]'),pages=$('[data-pagination]'),current=1,per=9;const card=t=>{const href=isBaseTrip(t.slug)?`viaggi/${encodeURIComponent(t.slug)}.html`:`viaggio.html?slug=${encodeURIComponent(t.slug)}`;return `<a class="trip-card" href="${href}"><div class="trip-image"><img src="${esc(imageSrc(t))}" alt="${esc(t.title)}" loading="lazy" width="800" height="500"><span class="trip-badge">${esc(t.type)}</span></div><div class="trip-body"><small>${esc(t.status)} · ${esc(t.destination)}</small><h3>${esc(t.title)}</h3><p>${esc(t.excerpt)}</p><div class="trip-meta"><span>${esc(t.durationLabel)}</span><strong>${money(t.price)}</strong></div></div></a>`};const render=()=>{let a=trips().filter(t=>t.status!=='Archiviato');let term=q?.value.toLowerCase().trim()||'';if(term)a=a.filter(t=>(t.title+' '+t.destination+' '+t.experience).toLowerCase().includes(term));if(type?.value)a=a.filter(t=>t.type===type.value);if(area?.value)a=a.filter(t=>t.area===area.value);if(price?.value==='low')a=a.filter(t=>t.price!=null&&t.price<=150);if(price?.value==='mid')a=a.filter(t=>t.price!=null&&t.price>150&&t.price<=1200);if(price?.value==='high')a=a.filter(t=>t.price==null||t.price>1200);let total=Math.max(1,Math.ceil(a.length/per));current=Math.min(current,total);let vis=a.slice((current-1)*per,current*per);grid.innerHTML=vis.length?vis.map(card).join(''):'<div class="empty"><h3>Nessun viaggio trovato</h3><p>Modifica o azzera i filtri.</p></div>';if(count)count.textContent=a.length+' proposte';if(pages){pages.innerHTML=Array.from({length:total},(_,i)=>`<button class="${i+1===current?'active':''}" data-page="${i+1}">${i+1}</button>`).join('');$$('[data-page]',pages).forEach(b=>b.onclick=()=>{current=+b.dataset.page;render();grid.scrollIntoView({behavior:'smooth',block:'start'})})}};[q,type,area,price].forEach(x=>x?.addEventListener(x===q?'input':'change',()=>{current=1;render()}));reset?.addEventListener('click',()=>{[q,type,area,price].forEach(x=>{if(x)x.value=''});current=1;render()});$$('[data-category]').forEach(b=>b.onclick=()=>{$$('[data-category]').forEach(x=>x.classList.remove('active'));b.classList.add('active');if(type)type.value=b.dataset.category;current=1;render()});render()}
function tripDetail(){const querySlug=new URLSearchParams(location.search).get('slug'),slug=document.body.dataset.trip||querySlug;if(!slug)return;let t=trips().find(x=>x.slug===slug);if(!t){document.body.classList.add('trip-not-found');return}$$('[data-trip-title]').forEach(x=>x.textContent=t.title);$$('[data-trip-type]').forEach(x=>x.textContent=t.type);$$('[data-trip-date]').forEach(x=>x.textContent=fmt(t.date));$$('[data-trip-duration]').forEach(x=>x.textContent=t.durationLabel);$$('[data-trip-price]').forEach(x=>x.textContent=money(t.price));$$('[data-trip-status]').forEach(x=>x.textContent=t.status);$$('[data-trip-destination]').forEach(x=>x.textContent=t.destination||'—');$$('[data-trip-transport]').forEach(x=>x.textContent=t.transport||'Da definire');$$('[data-trip-departure]').forEach(x=>x.textContent=t.departure||'Da definire');$$('[data-trip-min-people]').forEach(x=>x.textContent=t.minPeople||'Da definire');$$('[data-trip-excerpt]').forEach(x=>x.textContent=t.excerpt||'');$$('[data-trip-description]').forEach(x=>x.textContent=t.description||'Il programma dettagliato verrà definito dall’agenzia.');const nested=location.pathname.includes('/viaggi/'),prefix=nested?'../assets/images/':'assets/images/';const hero=$('.trip-frame>img');if(hero){hero.src=imageSrc(t,1600,prefix);hero.alt=t.title}$$('.info-row').forEach(row=>{const label=$('span',row)?.textContent.trim().toLowerCase(),value=$('strong',row);if(!value)return;if(label==='destinazione')value.textContent=t.destination||'—';if(label==='trasporto')value.textContent=t.transport||'Da definire';if(label==='partenza')value.textContent=t.departure||'Da definire'});document.title=t.title+' | Le CRì'}
function lightbox(){let box=$('[data-lightbox]');if(!box)return;let im=$('img',box),close=()=>{box.classList.remove('open');document.body.classList.remove('no-scroll')};$$('[data-gallery]').forEach(b=>b.onclick=()=>{im.src=b.dataset.gallery;im.alt=b.dataset.alt||'';box.classList.add('open');document.body.classList.add('no-scroll')});$('[data-lightbox-close]',box)?.addEventListener('click',close);box.onclick=e=>{if(e.target===box)close()};document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}
function admin(){let login=$('[data-admin-login]'),app=$('[data-admin-app]');if(!login||!app)return;let email=$('#admin-email'),pass=$('#admin-password'),msg=$('[data-login-message]');email.value=D.admin.email;pass.value=D.admin.password;const show=()=>{login.hidden=true;app.classList.add('show');renderAdmin()};if(sessionStorage.getItem('lecri_admin')==='1')show();login.addEventListener('submit',e=>{e.preventDefault();if(email.value===D.admin.email&&pass.value===D.admin.password){sessionStorage.setItem('lecri_admin','1');show()}else msg.textContent='Credenziali non corrette.'});$('[data-logout]')?.addEventListener('click',()=>{sessionStorage.removeItem('lecri_admin');location.reload()});$$('[data-admin-tab]').forEach(b=>b.onclick=()=>{$$('[data-admin-tab]').forEach(x=>x.classList.remove('active'));$$('[data-admin-section]').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(`[data-admin-section="${b.dataset.adminTab}"]`)?.classList.add('active')})}
function renderAdmin(){let tl=$('[data-admin-trips]'),rl=$('[data-admin-requests]'),req=read('lecri_requests',[]);$('[data-trip-total]').textContent=trips().length;$('[data-request-total]').textContent=req.length;if(tl)tl.innerHTML=trips().map(t=>`<tr><td><strong>${esc(t.title)}</strong><br><small>${esc(t.destination)}</small></td><td>${esc(t.type)}</td><td>${fmt(t.date)}</td><td>${esc(t.status)}</td><td><button class="table-action" data-edit-trip="${esc(t.slug)}">Modifica</button></td></tr>`).join('');if(rl)rl.innerHTML=req.length?req.map(r=>`<tr><td><strong>${esc(r.nome||r.name||'—')}</strong><br><small>${esc(r.email||'')}</small></td><td>${esc(r.source||'Contatto')}</td><td>${esc(r.messaggio||r.message||r.destinazione||'—')}</td><td><select class="request-status" data-request-status="${esc(r.id)}"><option ${r.status==='Nuova'?'selected':''}>Nuova</option><option ${r.status==='Da contattare'?'selected':''}>Da contattare</option><option ${r.status==='Contattata'?'selected':''}>Contattata</option><option ${r.status==='Archiviata'?'selected':''}>Archiviata</option></select></td><td><button class="table-action" data-delete-request="${esc(r.id)}">Elimina</button></td></tr>`).join(''):'<tr><td colspan="5">Nessuna richiesta salvata in questo browser.</td></tr>';$$('[data-request-status]').forEach(s=>s.onchange=()=>{let a=read('lecri_requests',[]);let r=a.find(x=>x.id===s.dataset.requestStatus);if(r)r.status=s.value;write('lecri_requests',a)});$$('[data-delete-request]').forEach(b=>b.onclick=()=>{write('lecri_requests',read('lecri_requests',[]).filter(x=>x.id!==b.dataset.deleteRequest));renderAdmin()});$$('[data-edit-trip]').forEach(b=>b.onclick=()=>openTripModal(b.dataset.editTrip))}
function openTripModal(slug){let t=trips().find(x=>x.slug===slug),m=$('[data-trip-modal]'),f=$('[data-trip-form]');if(!t||!m||!f)return;['title','destination','date','durationLabel','type','status','price','excerpt'].forEach(n=>{let i=f.elements[n];if(i)i.value=t[n]??''});f.elements.slug.value=slug;m.classList.add('open');f.onsubmit=e=>{e.preventDefault();let o=overrides(),fd=Object.fromEntries(new FormData(f).entries());fd.price=fd.price?Number(fd.price):null;delete fd.slug;o[slug]=fd;write('lecri_trip_overrides',o);m.classList.remove('open');renderAdmin()};$('[data-modal-close]',m).onclick=()=>m.classList.remove('open')}
menu();forms();cookies();catalog();tripDetail();lightbox();admin();
})();
