(()=>{
  const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
  const login=$('#login'), app=$('#app'), loginForm=$('#loginForm');
  const demoUser='admin@cantinabernardi.demo', demoPass='Bernardi1931!';
  const states=['nuova','da contattare','contattata','confermata','completata','archiviata'];
  const stateLabels={'nuova':'Nuova','da contattare':'Da contattare','contattata':'Contattata','confermata':'Confermata','completata':'Completata','archiviata':'Archiviata'};
  const typeLabels={'degustazioni':'Degustazione','contatti':'Contatto','eventi':'Evento','idee-regalo':'Idee regalo'};
  let requests=[], currentRequestIndex=null, currentWineIndex=null, pendingWineImage=null;

  function esc(v=''){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
  function person(x){return `${x.nome||''} ${x.cognome||''}`.trim()||'Senza nome'}
  function shortDate(v){if(!v)return '—';const d=new Date(v);return d.toLocaleDateString('it-IT',{day:'2-digit',month:'short',year:'numeric'})}
  function longDate(v){if(!v)return '—';const d=new Date(v);return d.toLocaleString('it-IT',{day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}
  function typeLabel(v){return typeLabels[v]||String(v||'Richiesta')}
  function stateLabel(v){return stateLabels[v]||String(v||'Nuova')}
  function stateClass(v){return `status-${String(v||'nuova').replace(/\s+/g,'-')}`}
  function loadRequests(){try{requests=JSON.parse(localStorage.getItem('bernardi_demo_requests')||'[]')}catch(_){requests=[]}}
  function saveRequests(){localStorage.setItem('bernardi_demo_requests',JSON.stringify(requests));renderEverything()}

  function showApp(){login.classList.add('hidden');app.classList.remove('hidden');loadRequests();renderEverything();updateDbStatus()}
  loginForm?.addEventListener('submit',e=>{e.preventDefault();$('#loginError').textContent='';if(loginForm.email.value===demoUser&&loginForm.password.value===demoPass){sessionStorage.setItem('bernardi_admin','1');showApp()}else $('#loginError').textContent='Credenziali non corrette.'});
  if(sessionStorage.getItem('bernardi_admin')==='1')showApp();
  $('#logout')?.addEventListener('click',()=>{sessionStorage.removeItem('bernardi_admin');location.reload()});

  const titles={overview:'Panoramica',requests:'Richieste',wines:'Vini',content:'Contenuti',settings:'Sistema'};
  function goTo(tab){
    $$('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
    $$('[data-panel]').forEach(p=>p.classList.toggle('hidden',p.dataset.panel!==tab));
    $('#adminTitle').textContent=titles[tab]||'Area amministrativa';
    $('#adminSectionLabel').textContent=tab==='overview'?'Area amministrativa':'Cantina Bernardi';
    $('#adminSidebar')?.classList.remove('open');
  }
  $$('[data-tab]').forEach(b=>b.addEventListener('click',()=>goTo(b.dataset.tab)));
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>goTo(b.dataset.go)));

  $('#sidebarOpen')?.addEventListener('click',()=>$('#adminSidebar')?.classList.add('open'));
  $('#sidebarClose')?.addEventListener('click',()=>$('#adminSidebar')?.classList.remove('open'));
  $('#refreshAdmin')?.addEventListener('click',()=>{loadRequests();renderEverything();$('#refreshAdmin').classList.add('spin');setTimeout(()=>$('#refreshAdmin')?.classList.remove('spin'),450)});

  function getWineState(){
    try{const stored=localStorage.getItem('bernardi_demo_wines_v231');if(stored)return JSON.parse(stored)}catch(_){}
    return (window.BERNARDI_WINES||[]).map((w,i)=>({...w,published:true,featured:i<4,shortDescription:w.shortDescription||'',description:w.description||'',custom:false,modified:false}));
  }
  function setWineState(state){
    try{localStorage.setItem('bernardi_demo_wines_v231',JSON.stringify(state))}
    catch(err){alert('Lo spazio locale del browser è pieno. Prova con un’immagine più leggera oppure collega il catalogo a Supabase.');return false}
    renderWines();renderStats();renderWineSummary();return true
  }
  function wineImageSrc(w){return w.imageData||('../assets/images/wines/'+(w.image||''))}
  function slugify(v=''){return v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80)}

  function renderEverything(){renderStats();renderRecent();renderRequests();renderWines();renderWineSummary();loadContent()}
  function renderStats(){
    const wines=getWineState();
    const pending=requests.filter(x=>['nuova','da contattare'].includes(x.status||'nuova')).length;
    $('#pendingCount').textContent=pending;
    $('#requestCount').textContent=requests.length;
    $('#navRequestCount').textContent=pending;
    $('#tasteCount').textContent=requests.filter(x=>x.type==='degustazioni').length;
    $('#wineCount').textContent=wines.filter(x=>x.published).length;
  }

  function requestRow(x,i,compact=false){
    const status=x.status||'nuova';
    if(compact)return `<button class="admin-request-row admin-request-row-compact" type="button" data-open-request="${i}"><span class="admin-request-avatar">${esc((x.nome||x.email||'?').charAt(0).toUpperCase())}</span><span class="admin-request-person"><strong>${esc(person(x))}</strong><small>${esc(x.email||x.telefono||'Nessun contatto')}</small></span><span class="admin-request-type">${esc(typeLabel(x.type))}</span><span class="admin-status ${stateClass(status)}">${esc(stateLabel(status))}</span><span class="admin-request-arrow">↗</span></button>`;
    return `<button class="admin-request-row" type="button" data-open-request="${i}"><span class="admin-request-person"><strong>${esc(person(x))}</strong><small>${esc(x.email||x.telefono||'Nessun contatto')}</small></span><span class="admin-request-type">${esc(typeLabel(x.type))}</span><span class="admin-request-date">${esc(shortDate(x.created_at))}</span><span class="admin-status ${stateClass(status)}">${esc(stateLabel(status))}</span><span class="admin-request-arrow">↗</span></button>`;
  }
  function attachRequestOpeners(){ $$('[data-open-request]').forEach(b=>b.onclick=()=>openDrawer(+b.dataset.openRequest)) }
  function renderRecent(){
    const el=$('#recentList'); if(!el)return;
    el.innerHTML=requests.length?requests.slice(0,5).map((x,i)=>requestRow(x,i,true)).join(''):`<div class="admin-empty"><span>↗</span><strong>Nessuna richiesta ricevuta</strong><p>Le nuove richieste compariranno qui.</p></div>`;
    attachRequestOpeners();
  }
  function filteredRequests(){
    const q=($('#requestSearch')?.value||'').trim().toLowerCase();
    const type=$('#requestTypeFilter')?.value||'all', status=$('#requestStatusFilter')?.value||'all';
    return requests.map((x,i)=>({x,i})).filter(({x})=>{
      const hay=[person(x),x.email,x.telefono,x.type].filter(Boolean).join(' ').toLowerCase();
      return (!q||hay.includes(q))&&(type==='all'||x.type===type)&&(status==='all'||(x.status||'nuova')===status);
    });
  }
  function renderRequests(){
    const el=$('#requestsList'); if(!el)return;
    const rows=filteredRequests();
    el.innerHTML=rows.length?rows.map(({x,i})=>requestRow(x,i)).join(''):`<div class="admin-empty"><span>⌕</span><strong>Nessun risultato</strong><p>Prova a modificare i filtri di ricerca.</p></div>`;
    attachRequestOpeners();
  }
  ['requestSearch','requestTypeFilter','requestStatusFilter'].forEach(id=>$('#'+id)?.addEventListener(id==='requestSearch'?'input':'change',renderRequests));

  function renderWineSummary(){
    const el=$('#wineSummary'); if(!el)return;
    const state=getWineState(), cats=['Rossi','Bianchi','Spumanti','Rosati'];
    el.innerHTML=cats.map(cat=>{const total=state.filter(x=>x.category===cat).length,pub=state.filter(x=>x.category===cat&&x.published).length,pct=total?Math.round(pub/total*100):0;return `<div class="admin-wine-summary-row"><div><strong>${esc(cat)}</strong><span>${pub}/${total} online</span></div><div class="admin-progress"><i style="width:${pct}%"></i></div></div>`}).join('');
  }
  function renderWines(){
    const el=$('#wineGrid'); if(!el)return;
    const q=($('#wineSearch')?.value||'').trim().toLowerCase(), cat=$('#wineCategoryFilter')?.value||'all';
    const state=getWineState();
    const items=state.map((w,i)=>({w,i})).filter(({w})=>(!q||`${w.name} ${w.denomination} ${w.category}`.toLowerCase().includes(q))&&(cat==='all'||w.category===cat));
    el.innerHTML=items.length?items.map(({w,i})=>`<article class="admin-wine-card"><div class="admin-wine-image"><img src="${esc(wineImageSrc(w))}" alt="${esc(w.name)}" loading="lazy"/><span class="admin-wine-category">${esc(w.category)}</span>${w.custom?'<span class="admin-wine-new">Nuovo</span>':''}</div><div class="admin-wine-card-body"><div><h3>${esc(w.name)}</h3><p>${esc(w.denomination||'')}</p></div><div class="admin-toggle-row"><span>Pubblicato</span><button class="admin-switch ${w.published?'on':''}" type="button" aria-pressed="${w.published?'true':'false'}" data-wine-pub="${i}"><i></i></button></div><div class="admin-toggle-row"><span>In evidenza</span><button class="admin-switch ${w.featured?'on':''}" type="button" aria-pressed="${w.featured?'true':'false'}" data-wine-feat="${i}"><i></i></button></div><div class="admin-wine-card-actions"><button class="admin-wine-edit" type="button" data-edit-wine="${i}">Modifica scheda</button><a href="${w.custom?`../vini/scheda/?slug=${encodeURIComponent(w.slug)}`:`../vini/${esc(w.slug)}/`}" target="_blank" rel="noopener">Apri sul sito ↗</a></div></div></article>`).join(''):`<div class="admin-empty admin-wines-empty"><span>◇</span><strong>Nessun vino trovato</strong><p>Modifica i filtri oppure aggiungi una nuova etichetta.</p></div>`;
    $$('[data-wine-pub]').forEach(b=>b.onclick=()=>mutateWine(+b.dataset.winePub,'published'));
    $$('[data-wine-feat]').forEach(b=>b.onclick=()=>mutateWine(+b.dataset.wineFeat,'featured'));
    $$('[data-edit-wine]').forEach(b=>b.onclick=()=>openWineEditor(+b.dataset.editWine));
  }
  function mutateWine(i,key){const state=getWineState();if(!state[i])return;state[i][key]=!state[i][key];state[i].modified=true;setWineState(state)}
  function setWinePreview(w){
    const box=$('#wineImagePreview');if(!box)return;
    const src=(w&&wineImageSrc(w))||pendingWineImage;
    box.innerHTML=src?`<img src="${esc(src)}" alt="Anteprima vino"/>`:'<span>Nessuna immagine</span>';
  }
  function openWineEditor(i=null,seed=null){
    const state=getWineState(); currentWineIndex=Number.isInteger(i)?i:null; pendingWineImage=null;
    const w=seed||(currentWineIndex!=null?state[currentWineIndex]:{name:'',category:'Rossi',denomination:'',slug:'',shortDescription:'',description:'',published:true,featured:false,custom:true});
    $('#wineEditorTitle').textContent=currentWineIndex==null?'Nuovo vino':'Modifica vino';
    $('#wineEditorKicker').textContent=currentWineIndex==null?'Nuova etichetta':'Scheda vino';
    $('#wineName').value=w.name||'';$('#wineCategory').value=w.category||'Rossi';$('#wineDenomination').value=w.denomination||'';$('#wineSlug').value=w.slug||'';$('#wineShortDescription').value=w.shortDescription||'';$('#wineDescription').value=w.description||'';$('#winePublished').checked=w.published!==false;$('#wineFeatured').checked=!!w.featured;
    pendingWineImage=w.imageData||null;setWinePreview(w);
    $('#deleteWine').classList.toggle('hidden',currentWineIndex==null);$('#duplicateWine').classList.toggle('hidden',currentWineIndex==null);
    $('#wineEditorStatus').textContent='';$('#wineDrawerOverlay').classList.remove('hidden');$('#wineDrawer').classList.remove('hidden');$('#wineDrawer').setAttribute('aria-hidden','false');document.body.classList.add('admin-drawer-open');
  }
  function closeWineEditor(){currentWineIndex=null;pendingWineImage=null;$('#wineDrawerOverlay').classList.add('hidden');$('#wineDrawer').classList.add('hidden');$('#wineDrawer').setAttribute('aria-hidden','true');document.body.classList.remove('admin-drawer-open');$('#wineImageFile').value=''}
  async function compressWineImage(file){
    const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});
    const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=data});
    const max=1200,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/webp',.82)
  }
  $('#addWine')?.addEventListener('click',()=>openWineEditor());
  $('#wineDrawerClose')?.addEventListener('click',closeWineEditor);$('#cancelWineEdit')?.addEventListener('click',closeWineEditor);$('#wineDrawerOverlay')?.addEventListener('click',closeWineEditor);
  $('#wineName')?.addEventListener('input',e=>{if(currentWineIndex==null&&!$('#wineSlug').dataset.touched)$('#wineSlug').value=slugify(e.target.value)});$('#wineSlug')?.addEventListener('input',e=>{e.target.dataset.touched='1';e.target.value=slugify(e.target.value)});
  $('#wineImageFile')?.addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;$('#wineEditorStatus').textContent='Ottimizzazione immagine…';try{pendingWineImage=await compressWineImage(file);setWinePreview({imageData:pendingWineImage});$('#wineEditorStatus').textContent='Immagine pronta.'}catch(_){$('#wineEditorStatus').textContent='Impossibile leggere questa immagine.'}});
  $('#wineEditorForm')?.addEventListener('submit',e=>{e.preventDefault();const state=getWineState(),form=e.currentTarget,fd=new FormData(form),data=Object.fromEntries(fd.entries());const slug=slugify(data.slug||data.name);if(!slug){$('#wineEditorStatus').textContent='Inserisci un nome o uno slug valido.';return}if(state.some((x,j)=>j!==currentWineIndex&&x.slug===slug)){ $('#wineEditorStatus').textContent='Esiste già un vino con questo slug.';return }
    const old=currentWineIndex!=null?state[currentWineIndex]:{};const w={...old,name:data.name.trim(),category:data.category,denomination:(data.denomination||'').trim(),slug,shortDescription:(data.shortDescription||'').trim(),description:(data.description||'').trim(),published:$('#winePublished').checked,featured:$('#wineFeatured').checked,custom:currentWineIndex==null?true:!!old.custom,modified:true};if(pendingWineImage)w.imageData=pendingWineImage;if(!w.image&&!w.imageData)w.image='';if(currentWineIndex==null)state.unshift(w);else state[currentWineIndex]=w;if(setWineState(state)){closeWineEditor();window.bernardiToast?.(currentWineIndex==null?'Vino aggiunto':'Vino aggiornato')}});
  $('#deleteWine')?.addEventListener('click',()=>{if(currentWineIndex==null)return;const state=getWineState(),w=state[currentWineIndex];if(confirm(`Eliminare definitivamente “${w?.name||'questo vino'}” dal catalogo locale?`)){state.splice(currentWineIndex,1);if(setWineState(state)){closeWineEditor();window.bernardiToast?.('Vino eliminato')}}});
  $('#duplicateWine')?.addEventListener('click',()=>{if(currentWineIndex==null)return;const w=getWineState()[currentWineIndex];if(!w)return;const copy={...w,name:`${w.name} — copia`,slug:`${w.slug}-copia`,custom:true,modified:true,published:false,featured:false};openWineEditor(null,copy)});
  $('#wineSearch')?.addEventListener('input',renderWines); $('#wineCategoryFilter')?.addEventListener('change',renderWines);
  $('#resetWines')?.addEventListener('click',()=>{if(confirm('Ripristinare il catalogo originale? Le modifiche, le aggiunte e le eliminazioni locali verranno annullate.')){localStorage.removeItem('bernardi_demo_wines_v231');localStorage.removeItem('bernardi_demo_wines');renderWines();renderStats();renderWineSummary();closeWineEditor()}});

  const fieldLabels={esperienza:'Esperienza',partecipanti:'Partecipanti',data_preferita:'Data preferita',orario:'Orario preferito',lingua:'Lingua',esigenze:'Esigenze alimentari',messaggio:'Messaggio',motivo:'Motivo del contatto',tipologia:'Tipologia',ospiti:'Numero ospiti',data_indicativa:'Data indicativa',azienda:'Azienda',budget:'Budget indicativo',quantita:'Quantità',destinatari:'Destinatari',data_necessaria:'Data necessaria'};
  function formatValue(key,v){if(!v)return '—';if(key.startsWith('data_')){const d=new Date(v+'T12:00:00');if(!isNaN(d))return d.toLocaleDateString('it-IT',{day:'2-digit',month:'long',year:'numeric'})}return String(v)}
  function openDrawer(i){
    const x=requests[i]; if(!x)return; currentRequestIndex=i;
    $('#drawerType').textContent=typeLabel(x.type); $('#drawerName').textContent=person(x); $('#drawerDate').textContent='Ricevuta '+longDate(x.created_at);
    const contacts=[];if(x.email)contacts.push(`<a href="mailto:${esc(x.email)}"><span>Email</span><strong>${esc(x.email)}</strong></a>`);if(x.telefono)contacts.push(`<a href="tel:${esc(x.telefono)}"><span>Telefono</span><strong>${esc(x.telefono)}</strong></a>`);$('#drawerContact').innerHTML=contacts.join('');
    $('#drawerStatus').value=x.status||'nuova';
    const excluded=new Set(['type','created_at','status','nome','cognome','email','telefono','privacy']);
    const details=Object.entries(x).filter(([k,v])=>!excluded.has(k)&&v!==''&&v!=null);
    $('#drawerDetails').innerHTML=details.length?details.map(([k,v])=>`<div class="admin-detail-row"><span>${esc(fieldLabels[k]||k.replaceAll('_',' '))}</span><p>${esc(formatValue(k,v))}</p></div>`).join(''):`<div class="admin-empty admin-empty-small"><strong>Nessun dettaglio aggiuntivo</strong></div>`;
    $('#drawerOverlay').classList.remove('hidden'); $('#requestDrawer').classList.remove('hidden'); $('#requestDrawer').setAttribute('aria-hidden','false'); document.body.classList.add('admin-drawer-open');
  }
  function closeDrawer(){currentRequestIndex=null;$('#drawerOverlay').classList.add('hidden');$('#requestDrawer').classList.add('hidden');$('#requestDrawer').setAttribute('aria-hidden','true');document.body.classList.remove('admin-drawer-open')}
  $('#drawerClose')?.addEventListener('click',closeDrawer); $('#drawerOverlay')?.addEventListener('click',closeDrawer); addEventListener('keydown',e=>{if(e.key==='Escape'){closeDrawer();closeWineEditor()}});
  $('#drawerStatus')?.addEventListener('change',e=>{if(currentRequestIndex==null)return;requests[currentRequestIndex].status=e.target.value;saveRequests();openDrawer(currentRequestIndex)});
  $('#deleteRequest')?.addEventListener('click',()=>{if(currentRequestIndex==null)return;if(confirm('Eliminare definitivamente questa richiesta dal browser?')){requests.splice(currentRequestIndex,1);saveRequests();closeDrawer()}});

  function loadContent(){const form=$('#contentForm');if(!form)return;try{const data=JSON.parse(localStorage.getItem('bernardi_demo_content')||'null');if(data)Object.entries(data).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v})}catch(_){} }
  $('#contentForm')?.addEventListener('submit',e=>{e.preventDefault();localStorage.setItem('bernardi_demo_content',JSON.stringify(Object.fromEntries(new FormData(e.currentTarget).entries())));$('#contentStatus').textContent='Bozza salvata in questo browser.'});

  function updateDbStatus(){const cfg=window.CANTINA_CONFIG||{};if(cfg.supabaseUrl&&cfg.supabaseAnonKey){$('#dbStatusTitle').textContent='Supabase configurato';$('#dbStatus').textContent='La configurazione pubblica è presente. Per gestire i dati reali dall’admin serve completare l’autenticazione amministrativa.';$('.admin-status-dot')?.classList.add('configured')}}
  $('#clearLocalData')?.addEventListener('click',()=>{if(confirm('Cancellare tutte le richieste, le impostazioni dei vini e le bozze salvate in questo browser?')){localStorage.removeItem('bernardi_demo_requests');localStorage.removeItem('bernardi_demo_wines_v231');localStorage.removeItem('bernardi_demo_wines');localStorage.removeItem('bernardi_demo_content');requests=[];renderEverything()}});
})();
