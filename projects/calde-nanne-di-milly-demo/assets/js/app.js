
(() => {
  const D = window.CN_DATA;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const euro = n => new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(Number(n||0));
  const clone = o => JSON.parse(JSON.stringify(o));
  const STORE_KEY = 'cnm_store_state_v2';
  const CART_KEY = 'cnm_cart_v1';
  const SESSION_KEY = 'cnm_session_v1';
  const FAV_KEY = 'cnm_favorites_v1';

  const ACCESS_CREDENTIALS = {
    b2c:{
      label:'Cliente B2C',
      email:'cliente@caldenannedimilly.test',
      password:'Cliente123!',
      session:{role:'b2c',name:'Giulia'}
    },
    b2b:{
      label:'Cliente B2B',
      email:'rivenditore@caldenannedimilly.test',
      password:'B2B123!',
      session:{role:'b2b',name:'Laura',customerId:'b001'}
    },
    admin:{
      label:'Amministratore',
      email:'admin@caldenannedimilly.test',
      password:'Admin123!',
      session:{role:'admin',name:'Amministratore'}
    }
  };

  const initialState = () => ({
    products: clone(D.products), orders: clone(D.orders), b2cCustomers: clone(D.b2cCustomers),
    b2bCustomers: clone(D.b2bCustomers), b2bRequests: clone(D.b2bRequests), promos: clone(D.promos),
    activity:[
      {date:'03/08/2026 17:20',user:'Super Admin',action:'Aggiornata disponibilità Sacco Nanna Nuvola'},
      {date:'03/08/2026 16:45',user:'Admin',action:'Richiesta B2B R-041 acquisita'},
      {date:'02/08/2026 11:10',user:'Super Admin',action:'Ordine CN-2026-0108 spostato in preparazione'}
    ],
  });
  let state = load(STORE_KEY, initialState());
  let cart = load(CART_KEY, []);
  let favorites = load(FAV_KEY, []);
  let session = load(SESSION_KEY, {role:'visitor',name:'Visitatore'});
  let adminTab = 'dashboard';
  let accountTab = 'overview';
  let contentTab = 'homepage';
  let settingsTab = 'general';
  let dashboardPeriod = 'year';
  let b2bShopFilters = {search:'',category:'',sort:'name'};
  let shopFilters = {category:'',animal:'',size:'',material:'',collection:'',availability:'',search:'',sort:'featured'};

  function ensureCRMData(){
    if(!state.cms){
      state.cms = {
        heroTitle:'La loro nanna, cucita con cura.',
        heroDescription:'Piccoli rifugi morbidi, pensati per accompagnare cani e gatti nei momenti più tranquilli della giornata.',
        heroPrimaryLabel:'Scopri lo shop',
        heroPrimaryLink:'#/shop',
        seoTitle:'Calde Nanne di Milly | Comfort artigianale',
        seoDescription:'Sacchi nanna, cucce e copertine per cani e gatti.',
        canonicalUrl:'[DOMINIO DA INSERIRE]',
        contactTitle:'Parliamo del prodotto giusto.',
        contactDescription:'Scrivici per disponibilità, misure e personalizzazioni.',
        footerDescription:'Prodotti tessili dedicati al comfort e al riposo di cani e gatti.',
        privacyIntro:'Consulta le informazioni relative al trattamento dei dati personali.',
        shippingIntro:'Consulta tempi, costi e condizioni di spedizione e reso.'
      };
    }
    if(!state.settings){
      state.settings = {
        businessName:'Calde Nanne di Milly',
        email:'[EMAIL DA INSERIRE]',
        address:'[INDIRIZZO DA INSERIRE]',
        vat:'[PARTITA IVA DA INSERIRE]',
        whatsapp:D.brand.whatsapp,
        currency:'EUR',
        orderPrefix:'CN',
        freeShipping:89,
        standardShipping:6.90,
        minimumB2B:120,
        preparationTime:'3–7 giorni lavorativi',
        carrier:'Corriere nazionale',
        trackingEnabled:true,
        customerEmails:true,
        lowStockAlerts:true
      };
    }
    if(!state.adminUsers){
      state.adminUsers = [
        {id:'u001',name:'Amministratore principale',email:'[EMAIL DA INSERIRE]',role:'Super amministratore',status:'Attivo'},
        {id:'u002',name:'Gestione ordini',email:'ordini@[DOMINIO DA INSERIRE]',role:'Amministratore',status:'Attivo'}
      ];
    }
    if(!state.finance){
      state.finance = {
        regime:'ordinary',
        vatRate:22,
        incomeTaxReserveRate:25,
        substituteTaxRate:15,
        profitabilityCoefficient:40,
        socialContributionRate:24,
        annualFixedContributions:0,
        contingencyRate:5,
        paymentFeeRate:2.2,
        shippingCostPerOrder:5.20,
        openingCashBalance:1500,
        reserveBalances:{vat:0,tax:0,social:0,contingency:0},
        reserveTransfers:[],
        expenses:[
          {id:'e001',date:'02/07/2026',supplier:'Tessuti e Filati Italia',description:'Pile teddy, cotone e tessuti coordinati',category:'Materiali',net:260.00,vat:57.20,gross:317.20,status:'Pagato',recurring:false},
          {id:'e002',date:'08/07/2026',supplier:'Imballaggi Casa',description:'Scatole, carta velina ed etichette',category:'Imballaggi',net:80.00,vat:17.60,gross:97.60,status:'Pagato',recurring:false},
          {id:'e003',date:'15/07/2026',supplier:'Corriere nazionale',description:'Spedizioni ordini luglio',category:'Spedizioni',net:115.00,vat:25.30,gross:140.30,status:'Pagato',recurring:false},
          {id:'e004',date:'30/07/2026',supplier:'Servizi di pagamento',description:'Commissioni su incassi elettronici',category:'Commissioni',net:34.00,vat:0.00,gross:34.00,status:'Pagato',recurring:false},
          {id:'e005',date:'01/08/2026',supplier:'Servizi digitali',description:'Canone gestionale e strumenti online',category:'Software',net:29.00,vat:6.38,gross:35.38,status:'Pagato',recurring:true},
          {id:'e006',date:'03/08/2026',supplier:'Studio professionale',description:'Consulenza amministrativa e fiscale',category:'Professionisti',net:120.00,vat:26.40,gross:146.40,status:'Pagato',recurring:false}
        ],
        invoiceMeta:{}
      };
    }
    if(!state.finance.invoiceMeta)state.finance.invoiceMeta={};
    state.products.forEach(product=>{
      if(!product.costing){
        const base=Number(product.price||0)/(1+(state.finance.vatRate||22)/100);
        product.costing={
          material:Number((base*.24).toFixed(2)),
          labor:Number((base*.20).toFixed(2)),
          packaging:Number(Math.max(1.8,base*.035).toFixed(2)),
          overhead:Number((base*.055).toFixed(2))
        };
      }
    });
    if(!state.collections){
      state.collections=clone(D.collections);
    }
    if(!state.customerPortal){
      state.customerPortal={
        b2c:{
          profile:{
            firstName:'Giulia',
            lastName:'Rossi',
            email:'giulia.rossi@example.test',
            phone:'333 111 2233',
            birthDate:'',
            newsletter:true
          },
          orderIds:['CN-2026-0108','CN-2026-0106','CN-2026-0104'],
          addresses:[
            {id:'a001',label:'Casa',recipient:'Giulia Rossi',address:'[INDIRIZZO CLIENTE]',city:'Padova',zip:'35100',province:'PD',default:true}
          ]
        },
        b2b:{
          profile:{
            company:'Bottega Quattro Zampe',
            contact:'Laura Neri',
            email:'ordini@esempio.test',
            phone:'049 000 0000',
            vat:'IT00000000001',
            taxCode:'[CODICE FISCALE DA INSERIRE]',
            sdi:'[SDI DA INSERIRE]',
            pec:'[PEC DA INSERIRE]'
          },
          orderIds:['CN-2026-0107','CN-2026-0105','CN-2026-0102'],
          addresses:[
            {id:'ba001',label:'Negozio',recipient:'Bottega Quattro Zampe',address:'[INDIRIZZO RIVENDITORE]',city:'Padova',zip:'35100',province:'PD',default:true},
            {id:'ba002',label:'Magazzino',recipient:'Bottega Quattro Zampe',address:'[INDIRIZZO MAGAZZINO]',city:'Padova',zip:'35100',province:'PD',default:false}
          ],
          documents:[
            {id:'d001',type:'Conferma ordine',number:'CO-2026-0107',date:'01/08/2026',amount:438.60,status:'Disponibile'},
            {id:'d002',type:'Documento di trasporto',number:'DDT-2026-0088',date:'24/07/2026',amount:216.20,status:'Disponibile'},
            {id:'d003',type:'Riepilogo condizioni',number:'COND-2026-01',date:'01/07/2026',amount:0,status:'Disponibile'}
          ]
        }
      };
    }
  }
  ensureCRMData();

  function load(key, fallback){ try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback} }
  function save(){ localStorage.setItem(STORE_KEY,JSON.stringify(state)); localStorage.setItem(CART_KEY,JSON.stringify(cart)); localStorage.setItem(FAV_KEY,JSON.stringify(favorites)); localStorage.setItem(SESSION_KEY,JSON.stringify(session)); updateHeader(); }
  function toast(msg){ const t=$('#toast'); t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200); }
  function route(){ return (location.hash.replace(/^#/,'') || '/').split('?')[0]; }
  function query(){ return new URLSearchParams((location.hash.split('?')[1]||'')); }
  function go(path){
    const target = `#${path}`;
    if(location.hash === target){
      render();
      window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    location.hash=path;
    window.scrollTo({top:0,behavior:'instant'});
  }
  function img(p){ return `assets/images/${p.id}.svg`; }
  function findProduct(idOrSlug){ return state.products.find(p=>p.id===idOrSlug||p.slug===idOrSlug); }
  function cartCount(){ return cart.reduce((a,x)=>a+x.qty,0); }
  function cartSubtotal(){ return cart.reduce((sum,x)=>{const p=findProduct(x.productId); return sum+(p?(p.promo||p.price)*x.qty:0)},0); }
  function statusClass(s){ return /Attivo|Pagato|Consegnato|Completato|Approvata|Spedito|Pronto/.test(s)?'ok':/Rimborsato|Rifiutata|Sospeso|Annullato/.test(s)?'danger':'warn'; }
  function td(label,value){ return `<td data-label="${label}">${value}</td>`; }
  function log(action){ state.activity.unshift({date:new Date().toLocaleString('it-IT'),user:session.name||session.role,action}); save(); }

  function header(){
    const publicLinks=[['/','Home'],['/shop','Shop'],['/collections','Collezioni'],['/personalizzazioni','Personalizzazioni'],['/chi-siamo','Chi siamo'],['/misure','Guida misure'],['/rivenditori','Rivenditori']];
    return `<div class="header-inner">
      <a class="brand" href="#/" aria-label="Calde Nanne di Milly - Home"><img class="brand-logo" src="assets/images/brand/logo-mark.svg" alt=""><span class="brand-wordmark">Calde Nanne di Milly</span></a>
      <nav class="desktop-nav" aria-label="Navigazione principale">${publicLinks.map(([u,l])=>`<a href="#${u}" data-route="${u}">${l}</a>`).join('')}</nav>
      <div class="header-actions">
        <a class="icon-btn hide-mobile" href="#/preferiti" aria-label="Preferiti">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path></svg>
          ${favorites.length ? `<span class="count">${favorites.length}</span>` : ``}
        </a>
        <a class="icon-btn" href="#/account" aria-label="Account">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6"></path></svg>
        </a>
        <a class="icon-btn" href="#/carrello" aria-label="Carrello">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8h11l1 12h-13l1-12Z"></path><path d="M9 9V6.5a3 3 0 0 1 6 0V9"></path></svg>
          ${cartCount() ? `<span class="count">${cartCount()}</span>` : ``}
        </a>
        <button class="icon-btn mobile-toggle" id="mobile-toggle" aria-label="Apri menu" aria-expanded="false">
          <svg class="menu-open-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16"></path>
          </svg>
          <svg class="menu-close-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18"></path>
          </svg>
        </button>
      </div>
    </div>
    <div class="mobile-menu" id="mobile-menu"><nav>${publicLinks.map(([u,l])=>`<a href="#${u}">${l}</a>`).join('')}<a href="#/contatti">Contatti</a><a href="#/faq">FAQ</a></nav></div>`;
  }
  function footer(){
    return `<div class="footer"><div class="container">
      <div class="footer-grid">
        <div><div class="footer-brand"><img class="footer-logo" src="assets/images/brand/logo-mark-light.svg" alt="Logo Calde Nanne di Milly"><h3>Calde Nanne di Milly</h3></div><p style="color:rgba(255,249,239,.7);max-width:360px">${state.cms.footerDescription}</p><div class="actions"><a class="btn light small social-button" href="${D.brand.instagramUrl}" target="_blank" rel="noopener" aria-label="Apri Instagram di Calde Nanne di Milly"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.4" cy="6.6" r=".8" fill="currentColor" stroke="none"></circle></svg><span>Instagram</span></a><a class="btn light small social-button" href="${D.brand.facebookUrl}" target="_blank" rel="noopener" aria-label="Apri Facebook di Calde Nanne di Milly"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4.5A14 14 0 0 0 14.5 4C12 4 10 5.5 10 8.5V11H7v4h3v5h4v-5h3.2l.8-4H14V8.8c0-.6.3-.8 1-.8Z"></path></svg><span>Facebook</span></a></div></div>
        <div><h4>Acquista</h4><a href="#/shop">Tutto lo shop</a><a href="#/shop?category=Sacchi%20nanna">Sacchi nanna</a><a href="#/shop?category=Cucce%20e%20cuscini">Cucce e cuscini</a><a href="#/shop?category=Copertine">Copertine</a><a href="#/shop?category=Borse">Borse</a></div>
        <div><h4>Scopri</h4><a href="#/chi-siamo">Chi siamo</a><a href="#/come-lavoriamo">Come lavoriamo</a><a href="#/misure">Guida alle misure</a><a href="#/faq">FAQ</a><a href="#/rivenditori">Area rivenditori</a><a href="#/crm">Accesso amministrativo</a></div>
        <div><h4>Assistenza</h4><a href="#/contatti">Contatti</a><a href="${D.brand.whatsappUrl}" target="_blank" rel="noopener">WhatsApp ${D.brand.whatsapp}</a><a href="#/spedizioni-resi">Spedizioni e resi</a><a href="#/privacy">Privacy</a><a href="#/cookie">Cookie</a><a href="#/termini">Termini</a></div>
      </div>
      <div class="footer-bottom"><span>© 2026 Calde Nanne di Milly · Tutti i diritti riservati · v1.2.14</span><span>[PARTITA IVA DA INSERIRE] · [INDIRIZZO DA INSERIRE]</span></div>
    </div></div>`;
  }
  function updateHeader(){
    $('#site-header').innerHTML=header();
    $('#site-footer').innerHTML=footer();
    const current=route();
    $$('[data-route]').forEach(a=>a.classList.toggle('active',a.dataset.route===current));
    const mobileToggle = $('#mobile-toggle');
    const mobileMenu = $('#mobile-menu');

    const setMobileMenu = (open) => {
      if (!mobileMenu || !mobileToggle) return;
      mobileMenu.classList.toggle('open', open);
      mobileToggle.classList.toggle('open', open);
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
      document.body.classList.toggle('menu-is-open', open);
    };

    mobileToggle?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      setMobileMenu(!mobileMenu.classList.contains('open'));
    });

    $$('#mobile-menu a').forEach(a => a.addEventListener('click', () => setMobileMenu(false)));

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setMobileMenu(false);
    }, { once: true });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1100) setMobileMenu(false);
    }, { once: true });
  }

  function productCard(p, b2b=false){
    let price = p.promo || p.price;
    let priceHtml = p.promo?`<span class="price">${euro(p.promo)}</span><span class="old-price">${euro(p.price)}</span>`:`<span class="price">${euro(p.price)}</span>`;
    if(b2b){
      const cust=currentB2B(); const disc=cust?.discount||0; const final=p.b2b*(1-disc/100);
      priceHtml=`<span class="price">${euro(final)}</span><span class="old-price">${euro(p.b2b)}</span>`;
    }
    return `<article class="product-card">
      <div class="product-media"><a href="#/prodotto/${p.slug}"><img src="${img(p)}" alt="${p.name}" loading="lazy"></a><span class="badge">${p.badge}</span><button class="favorite ${favorites.includes(p.id)?'on':''}" data-fav="${p.id}" aria-label="Aggiungi ${p.name} ai preferiti">♡</button></div>
      <div class="product-info"><div class="product-meta">${p.category} · ${p.animal}</div><h3><a href="#/prodotto/${p.slug}">${p.name}</a></h3><div class="swatches">${p.colors.slice(0,3).map(()=>'<span class="swatch"></span>').join('')}</div><div class="price-row">${priceHtml}</div><button class="btn small primary" data-quick="${p.id}" data-b2b="${b2b}">Aggiungi</button></div>
    </article>`;
  }
  function bindCards(){
    $$('[data-fav]').forEach(b=>b.onclick=()=>{const id=b.dataset.fav;favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save();b.classList.toggle('on');toast(favorites.includes(id)?'Aggiunto ai preferiti':'Rimosso dai preferiti')});
    $$('[data-quick]').forEach(b=>b.onclick=()=>addToCart(b.dataset.quick,1,{size:findProduct(b.dataset.quick).sizes[0],color:findProduct(b.dataset.quick).colors[0],b2b:b.dataset.b2b==='true'}));
  }

  function home(){
    const featured=state.products.filter(p=>p.featured).slice(0,4);
    const newP=state.products.filter(p=>p.new).slice(0,4);
    return `<div class="page">
      <section class="hero"><div class="container hero-grid">
        <div class="hero-copy"><div class="eyebrow">Comfort tessile artigianale</div><h1>${state.cms.heroTitle}</h1><p>${state.cms.heroDescription}</p><div class="actions"><a class="btn dark" href="${state.cms.heroPrimaryLink}">${state.cms.heroPrimaryLabel}</a><a class="btn light" href="${D.brand.whatsappUrl}" target="_blank" rel="noopener">Contattaci su WhatsApp</a></div>
          <div class="hero-note"><div><strong>20+</strong><span>prodotti</span></div><div><strong>Su misura</strong><span>varianti e ricami</span></div><div><strong>Familiare</strong><span>cura in ogni dettaglio</span></div></div>
        </div>
        <div class="hero-art"><img src="assets/images/hero.svg" alt="Cane avvolto in un sacco nanna beige"></div>
      </div></section>
      <section class="section cream"><div class="container"><div class="section-heading"><div><div class="eyebrow">Esplora</div><h2>Un posto morbido per ogni momento.</h2></div><a class="btn" href="#/shop">Vedi tutto</a></div>
        <div class="grid cols-4">
          ${[
            ['Sacchi nanna','Rifugi avvolgenti per chi ama dormire raccolto.'],
            ['Cucce e cuscini','Forme morbide e ordinate per gli spazi di casa.'],
            ['Copertine','Tessuti pratici per divano, viaggio e cuccia.'],
            ['Borse','Comfort e funzionalità per i piccoli spostamenti.']
          ].map(([n,d])=>`<a class="category-card card" href="#/shop?category=${encodeURIComponent(n)}"><h3>${n}</h3><p>${d}</p><span>Scopri →</span></a>`).join('')}
        </div>
      </div></section>
      <section class="section"><div class="container"><div class="section-heading"><div><div class="eyebrow">Più amati</div><h2>I preferiti della community.</h2></div><a href="#/shop" class="btn">Tutti i prodotti</a></div><div class="grid cols-4 product-grid-mobile">${featured.map(p=>productCard(p)).join('')}</div></div></section>
      <section class="section alt"><div class="container editorial-split"><div class="editorial-image"><img src="assets/images/workshop.svg" alt="Illustrazione del laboratorio tessile"></div><div><div class="eyebrow">Una piccola produzione familiare</div><h2>Dalla scelta del tessuto all’ultimo controllo.</h2><p class="lead">Ogni prodotto nasce da una combinazione di materiali, misure e dettagli studiati per risultare piacevole da usare e semplice da inserire negli ambienti di casa.</p><div class="checklist"><div class="check">Taglio e composizione dei tessuti</div><div class="check">Cuciture e imbottiture controllate</div><div class="check">Preparazione e confezionamento dell’ordine</div></div><a class="btn dark" href="#/come-lavoriamo">Come lavoriamo</a></div></div></section>
      <section class="section"><div class="container"><div class="section-heading"><div><div class="eyebrow">Appena arrivati</div><h2>Nuovi colori, nuove consistenze.</h2></div></div><div class="grid cols-4 product-grid-mobile">${newP.map(p=>productCard(p)).join('')}</div></div></section>
      <section class="section cream"><div class="container editorial-split reverse"><div class="editorial-image"><img src="${img(findProduct('p03'))}" alt="Collezione Autunno Morbido"></div><div><div class="eyebrow">Collezione stagionale</div><h2>Autunno Morbido</h2><p class="lead">Cannella, cacao, tortora e texture avvolgenti per accompagnare la stagione più raccolta dell’anno.</p><a class="btn primary" href="#/collections">Scopri la collezione</a></div></div></section>
      <section class="section"><div class="container"><div class="section-heading"><div><div class="eyebrow">Personalizzazioni</div><h2>Un prodotto davvero loro.</h2></div></div><div class="grid cols-3"><div class="card pad"><h3>Nome ricamato</h3><p>Aggiungi il nome dell’animale scegliendo posizione e colore del filo.</p></div><div class="card pad"><h3>Misure dedicate</h3><p>Invia le misure e descrivi il modo in cui il tuo animale ama riposare.</p></div><div class="card pad"><h3>Tessuti e fantasie</h3><p>Combina materiali e colori disponibili oppure richiedi una proposta.</p></div></div><div style="margin-top:26px"><a class="btn dark" href="#/personalizzazioni">Configura una richiesta</a></div></div></section>
      <section class="section alt"><div class="container"><div class="section-heading"><div><div class="eyebrow">Recensioni</div><h2>Piccole storie di nanna.</h2></div></div><div class="grid cols-3">${D.reviews.slice(0,6).map(r=>`<article class="card review-card"><div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div><blockquote>“${r.text}”</blockquote><cite>${r.name} · ${r.product}</cite></article>`).join('')}</div></div></section>
      <section class="section cream"><div class="container editorial-split"><div class="editorial-image"><img src="assets/images/b2b.svg" alt="Area rivenditori Calde Nanne di Milly"></div><div><div class="eyebrow">Per negozi e professionisti</div><h2>Un’area riservata per ordinare con semplicità.</h2><p class="lead">Catalogo dedicato, prezzi B2B, sconto personale, storico e riordino. Tutto in un’unica interfaccia.</p><a class="btn dark" href="#/rivenditori">Richiedi accesso</a></div></div></section>
      <section class="section compact"><div class="container"><div class="newsletter"><div><h3>Una mail ogni tanto, solo quando c’è qualcosa di morbido da raccontare.</h3><p>Novità, collezioni e disponibilità direttamente nella tua casella email.</p></div><form class="newsletter-form" id="newsletter-form"><input type="email" required placeholder="La tua email"><button class="btn dark">Iscriviti</button></form></div></div></section>
    </div>`;
  }

  function shop(){
    const q=query();
    if(q.get('category')) shopFilters.category=q.get('category');
    let list=state.products.filter(p=>{
      return (!shopFilters.category||p.category===shopFilters.category) &&
      (!shopFilters.animal||p.animal.includes(shopFilters.animal)) &&
      (!shopFilters.size||p.sizes.includes(shopFilters.size)) &&
      (!shopFilters.material||p.material.toLowerCase().includes(shopFilters.material.toLowerCase())) &&
      (!shopFilters.collection||p.collection===shopFilters.collection) &&
      (!shopFilters.availability||(shopFilters.availability==='available'?p.stock-p.reserved>0:p.stock-p.reserved<=0)) &&
      (!shopFilters.search||(`${p.name} ${p.category} ${p.material}`).toLowerCase().includes(shopFilters.search.toLowerCase()));
    });
    if(shopFilters.sort==='price-asc') list.sort((a,b)=>(a.promo||a.price)-(b.promo||b.price));
    if(shopFilters.sort==='price-desc') list.sort((a,b)=>(b.promo||b.price)-(a.promo||a.price));
    if(shopFilters.sort==='new') list.sort((a,b)=>Number(b.new)-Number(a.new));
    return `<div class="page"><section class="page-hero"><div class="container"><div class="breadcrumbs"><a href="#/">Home</a> / Shop</div><div class="eyebrow">Catalogo pubblico</div><h1>Shop</h1><p>Sacchi nanna, cucce, copertine, cuscini, borse e accessori tessili per cani e gatti.</p></div></section>
    <section class="section compact"><div class="container shop-layout">
      <aside class="filters"><div class="filter-group"><h4>Cerca</h4><input id="f-search" value="${shopFilters.search}" placeholder="Nome o materiale"></div>
      <div class="filter-row">
        <div class="filter-group"><h4>Categoria</h4><select id="f-category"><option value="">Tutte</option>${[...new Set(state.products.map(p=>p.category))].map(x=>`<option ${shopFilters.category===x?'selected':''}>${x}</option>`).join('')}</select></div>
        <div class="filter-group"><h4>Animale</h4><select id="f-animal"><option value="">Tutti</option><option ${shopFilters.animal==='Cane'?'selected':''}>Cane</option><option ${shopFilters.animal==='Gatto'?'selected':''}>Gatto</option></select></div>
        <div class="filter-group"><h4>Misura</h4><select id="f-size"><option value="">Tutte</option>${['S','M','L','XL'].map(x=>`<option ${shopFilters.size===x?'selected':''}>${x}</option>`).join('')}</select></div>
        <div class="filter-group"><h4>Collezione</h4><select id="f-collection"><option value="">Tutte</option>${state.collections.map(x=>`<option ${shopFilters.collection===x.name?'selected':''}>${x.name}</option>`).join('')}</select></div>
        <div class="filter-group"><h4>Disponibilità</h4><select id="f-availability"><option value="">Tutte</option><option value="available" ${shopFilters.availability==='available'?'selected':''}>Disponibili</option><option value="soldout" ${shopFilters.availability==='soldout'?'selected':''}>Esauriti</option></select></div>
      </div><button class="btn small block" id="reset-filters">Azzera filtri</button></aside>
      <div><div class="shop-toolbar"><span class="result-count">${list.length} prodotti</span><select id="f-sort"><option value="featured">In evidenza</option><option value="new" ${shopFilters.sort==='new'?'selected':''}>Novità</option><option value="price-asc" ${shopFilters.sort==='price-asc'?'selected':''}>Prezzo crescente</option><option value="price-desc" ${shopFilters.sort==='price-desc'?'selected':''}>Prezzo decrescente</option></select></div>
      ${list.length?`<div class="grid cols-3 product-grid-mobile">${list.map(p=>productCard(p)).join('')}</div>`:`<div class="empty"><h2>Nessun prodotto</h2><p>Modifica i filtri per ampliare la ricerca.</p></div>`}</div>
    </div></section></div>`;
  }

  function productPage(slug){
    const p=findProduct(slug); if(!p) return notFound();
    const related=state.products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4);
    return `<div class="page"><section class="page-hero compact"><div class="container"><div class="breadcrumbs"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / ${p.name}</div></div></section>
    <section class="section compact"><div class="container product-detail">
      <div><div class="gallery-main"><img id="main-product-image" src="${img(p)}" alt="${p.name}"></div><div class="thumbs">${[0,1,2,3].map((n)=>`<button class="thumb" data-thumb="${img(p)}"><img src="${img(p)}" alt="Vista ${n+1} di ${p.name}"></button>`).join('')}</div></div>
      <div class="detail-panel"><div class="eyebrow">${p.category} · ${p.collection}</div><h1>${p.name}</h1><p>${p.description}</p><div class="detail-price">${p.promo?`${euro(p.promo)} <span class="old-price">${euro(p.price)}</span>`:euro(p.price)}</div>
        <div class="variant-row"><label>Misura<select id="pd-size">${p.sizes.map(x=>`<option>${x}</option>`).join('')}</select></label><label>Colore<select id="pd-color">${p.colors.map(x=>`<option>${x}</option>`).join('')}</select></label></div>
        ${p.customizable?`<label>Personalizzazione<select id="pd-custom"><option value="">Nessuna</option><option value="Ricamo nome (+8 €)">Ricamo nome (+8 €)</option></select></label><label style="margin-top:12px">Nome dell’animale<input id="pd-name" placeholder="Es. Milly"></label>`:''}
        <div class="quantity-row"><label>Quantità<input id="pd-qty" type="number" min="1" max="10" value="1"></label><button class="btn dark" id="pd-add">Aggiungi al carrello</button></div>
        <a class="btn light block" target="_blank" rel="noopener" href="${D.brand.whatsappUrl}?text=${encodeURIComponent(`Ciao, vorrei informazioni su ${p.name} - ${location.href}`)}">Chiedi su WhatsApp</a>
        <div class="info-list"><div><span>Materiali</span><strong>${p.material}</strong></div><div><span>Disponibilità</span><strong>${p.stock-p.reserved>0?`${p.stock-p.reserved} disponibili`:'Su ordinazione'}</strong></div><div><span>Preparazione</span><strong>${p.prep}</strong></div><div><span>Lavaggio</span><strong>${p.care}</strong></div></div>
      </div>
    </div></section>
    <section class="section cream"><div class="container"><div class="section-heading"><div><div class="eyebrow">Potrebbero piacerti</div><h2>Prodotti correlati</h2></div></div><div class="grid cols-4 product-grid-mobile">${related.map(x=>productCard(x)).join('')}</div></div></section></div>`;
  }

  function addToCart(id,qty=1,variant={}){
    const p=findProduct(id);if(!p)return;
    const customExtra=variant.custom?.includes('+8')?8:0;
    const existing=cart.find(x=>x.productId===id&&x.size===variant.size&&x.color===variant.color&&x.custom===variant.custom&&x.b2b===variant.b2b);
    if(existing)existing.qty+=qty;else cart.push({lineId:crypto.randomUUID?.()||String(Date.now()),productId:id,qty,size:variant.size||p.sizes[0],color:variant.color||p.colors[0],custom:variant.custom||'',petName:variant.petName||'',customExtra,b2b:!!variant.b2b});
    save();toast(`${p.name} aggiunto al carrello`);
  }

  function cartPage(){
    if(!cart.length)return `<div class="page"><section class="page-hero"><div class="container"><h1>Il carrello è vuoto.</h1><p>Scopri sacchi nanna, cucce e copertine nel catalogo.</p><a class="btn dark" href="#/shop">Vai allo shop</a></div></section></div>`;
    const subtotal=cart.reduce((sum,x)=>{const p=findProduct(x.productId);let price=(p.promo||p.price)+x.customExtra;if(x.b2b&&session.role==='b2b'){const c=currentB2B();price=p.b2b*(1-(c?.discount||0)/100)+x.customExtra}return sum+price*x.qty},0);
    const shipping=subtotal>=89?0:6.9;
    return `<div class="page"><section class="page-hero"><div class="container"><div class="breadcrumbs">Home / Carrello</div><h1>Carrello</h1></div></section><section class="section compact"><div class="container cart-layout"><div class="cart-list">${cart.map(x=>{const p=findProduct(x.productId);let price=(p.promo||p.price)+x.customExtra;if(x.b2b&&session.role==='b2b'){const c=currentB2B();price=p.b2b*(1-(c?.discount||0)/100)+x.customExtra}return `<div class="cart-item"><img src="${img(p)}" alt="${p.name}"><div><h3>${p.name}</h3><div class="muted">${x.size} · ${x.color}${x.custom?` · ${x.custom} ${x.petName?`(${x.petName})`:''}`:''}${x.b2b?' · B2B':''}</div><div class="price">${euro(price)}</div></div><div><label>Qtà<input data-cart-qty="${x.lineId}" type="number" min="1" max="99" value="${x.qty}" style="width:76px"></label><button class="btn small danger" data-remove="${x.lineId}">Rimuovi</button></div></div>`}).join('')}</div>
      <aside class="summary"><h3>Riepilogo</h3><div class="summary-line"><span>Subtotale</span><strong>${euro(subtotal)}</strong></div><div class="summary-line"><span>Spedizione</span><strong>${shipping?euro(shipping):'Gratuita'}</strong></div><div class="summary-line total"><span>Totale</span><strong>${euro(subtotal+shipping)}</strong></div><a class="btn dark block" href="#/checkout">Procedi al checkout</a><a class="btn light block" style="margin-top:8px" href="#/shop">Continua lo shopping</a></aside>
    </div></section></div>`;
  }

  function checkout(){
    if(!cart.length)return cartPage();
    return `<div class="page"><section class="page-hero"><div class="container"><h1>Checkout</h1><p>Inserisci i dati di spedizione e scegli il metodo di pagamento.</p></div></section><section class="section compact"><div class="container checkout-layout"><form class="admin-form" id="checkout-form"><h3>Dati cliente</h3><div class="form-grid"><label>Nome<input required name="name"></label><label>Cognome<input required name="surname"></label><label>Email<input required type="email" name="email"></label><label>Telefono<input required name="phone"></label><label class="full">Indirizzo<input required name="address"></label><label>Città<input required name="city"></label><label>CAP<input required name="zip"></label><label>Provincia<input required name="province"></label><label>Paese<select name="country"><option>Italia</option></select></label></div><h3 style="margin-top:28px">Spedizione e pagamento</h3><div class="form-grid"><label>Metodo di spedizione<select><option>Standard 3–5 giorni</option><option>Ritiro da concordare</option></select></label><label>Pagamento<select name="payment"><option>Carta</option><option>PayPal</option><option>Bonifico</option>${session.role==='b2b'?'<option>Da concordare B2B</option>':''}</select></label><label class="full">Note<textarea name="notes" placeholder="Indicazioni per l’ordine"></textarea></label></div><label style="margin-top:18px"><span><input required type="checkbox" style="width:auto"> Accetto i termini e le condizioni di vendita.</span></label><button class="btn dark" style="margin-top:18px">Conferma ordine</button></form><aside class="summary"><h3>Riepilogo ordine</h3>${cart.map(x=>{const p=findProduct(x.productId);return `<div class="summary-line"><span>${x.qty} × ${p.name}</span><strong>${euro((p.promo||p.price)*x.qty)}</strong></div>`}).join('')}<div class="summary-line total"><span>Totale</span><strong>${euro(cartSubtotal()+(cartSubtotal()>=89?0:6.9))}</strong></div></aside></div></section></div>`;
  }

  function genericPage(type){
    const pages={
      'chi-siamo':['Una piccola storia familiare.','Calde Nanne di Milly nasce dalla voglia di trasformare tessuti morbidi e idee quotidiane in prodotti pensati per i momenti di riposo di cani e gatti.','Una realtà familiare dedicata alla creazione di prodotti morbidi, pratici e curati nei dettagli.'],
      'come-lavoriamo':['Come lavoriamo','Dalla scelta dei materiali al confezionamento, ogni fase può essere raccontata in modo trasparente e ordinato.','Selezione tessuti, taglio, cucitura, imbottitura, controllo delle finiture e preparazione dell’ordine.'],
      'contatti':['Parliamo del prodotto giusto.','WhatsApp resta il canale più diretto per richieste, personalizzazioni e assistenza.','Usa il modulo oppure scrivi direttamente al numero reale indicato.'],
    };
    const [title,lead,extra]=pages[type];
    return `<div class="page"><section class="page-hero"><div class="container"><div class="eyebrow">Calde Nanne di Milly</div><h1>${title}</h1><p>${lead}</p></div></section><section class="section compact"><div class="container editorial-split"><div><h2>${extra}</h2><p class="lead">Per informazioni su prodotti, disponibilità e personalizzazioni puoi contattarci direttamente attraverso i nostri canali ufficiali.</p>${type==='contatti'?`<div class="actions"><a class="btn dark" href="${D.brand.whatsappUrl}" target="_blank" rel="noopener">WhatsApp ${D.brand.whatsapp}</a><a class="btn" href="${D.brand.instagramUrl}" target="_blank" rel="noopener">Instagram</a></div>`:''}</div><div class="editorial-image"><img src="assets/images/${type==='come-lavoriamo'?'workshop':'hero'}.svg" alt="${title}"></div></div></section>${type==='contatti'?contactForm():''}</div>`;
  }

  function contactForm(){
    return `<section class="section cream"><div class="container narrow"><h2>Invia una richiesta</h2><form class="admin-form site-form"><div class="form-grid"><label>Nome<input required></label><label>Email<input required type="email"></label><label>Telefono<input></label><label>Argomento<select><option>Informazioni prodotto</option><option>Personalizzazione</option><option>Ordine</option><option>Rivenditori</option></select></label><label class="full">Messaggio<textarea required></textarea></label></div><button class="btn dark" style="margin-top:16px">Invia richiesta</button></form></div></section>`;
  }

  function collectionsPage(){
    return `<div class="page"><section class="page-hero"><div class="container"><div class="eyebrow">Tre atmosfere</div><h1>Collezioni</h1><p>Linee coordinate per raccontare materiali, stagioni e modi diversi di vivere la casa.</p></div></section>${state.collections.map((c,i)=>{const ps=state.products.filter(p=>p.collection===c.name).slice(0,4);return `<section class="section ${i%2?'cream':''}"><div class="container"><div class="section-heading"><div><div class="eyebrow">Collezione 0${i+1}</div><h2>${c.name}</h2><p class="lead">${c.description}</p></div></div><div class="grid cols-4 product-grid-mobile">${ps.map(p=>productCard(p)).join('')}</div></div></section>`}).join('')}</div>`;
  }

  function customPage(){
    return `<div class="page"><section class="page-hero"><div class="container"><div class="eyebrow">Su misura</div><h1>Personalizzazioni</h1><p>Scegli i dettagli principali e invia una richiesta. Il prezzo mostrato è indicativo e le richieste complesse vengono confermate separatamente.</p></div></section><section class="section compact"><div class="container grid cols-2"><div><h2>Costruiamo insieme il loro piccolo rifugio.</h2><div class="checklist"><div class="check">Nome dell’animale e ricamo</div><div class="check">Misure e forma desiderata</div><div class="check">Colore, fantasia e materiale</div><div class="check">Note sull’utilizzo quotidiano</div></div></div><form class="admin-form site-form"><div class="form-grid"><label>Nome dell’animale<input required></label><label>Tipo di animale<select><option>Cane</option><option>Gatto</option><option>Altro</option></select></label><label>Prodotto<select>${[...new Set(state.products.map(p=>p.category))].map(x=>`<option>${x}</option>`).join('')}</select></label><label>Misura<select><option>S</option><option>M</option><option>L</option><option>XL / Su misura</option></select></label><label>Colore<input placeholder="Es. beige"></label><label>Materiale<select><option>Teddy</option><option>Cotone</option><option>Bouclé</option><option>Da consigliare</option></select></label><label>Ricamo<select><option>No</option><option>Sì (+8 €)</option></select></label><label class="full">Note<textarea placeholder="Inserisci misure e richieste"></textarea></label></div><button class="btn dark" style="margin-top:16px">Invia richiesta</button></form></div></section></div>`;
  }

  function sizesPage(){
    return `<div class="page"><section class="page-hero"><div class="container"><div class="eyebrow">Prima dell’ordine</div><h1>Guida alle misure</h1><p>La razza da sola non è sufficiente: misura sempre il tuo animale nella posizione in cui riposa più spesso.</p></div></section><section class="section compact"><div class="container grid cols-2"><div class="card pad"><h2>Come misurare</h2><ol><li>Misura la lunghezza dal petto alla base della coda.</li><li>Aggiungi 10–20 cm in base alla posizione di riposo.</li><li>Controlla altezza e larghezza interna del prodotto.</li><li>In caso di dubbio, invia le misure su WhatsApp.</li></ol><div class="notice"><strong>Importante</strong>Le misure sono indicative e devono essere verificate per il singolo animale.</div></div><div class="table-card"><div class="table-head"><h3>Tabella taglie</h3></div><div class="table-scroll"><table><thead><tr><th>Taglia</th><th>Lunghezza animale</th><th>Uso indicativo</th></tr></thead><tbody>${[['S','fino a 35 cm','Gatti e cani piccoli'],['M','35–50 cm','Cani piccoli/medi'],['L','50–70 cm','Cani medi'],['XL','oltre 70 cm','Su verifica']].map(r=>`<tr>${td('Taglia',r[0])}${td('Lunghezza',r[1])}${td('Uso',r[2])}</tr>`).join('')}</tbody></table></div></div></div></section></div>`;
  }

  function faqPage(){
    return `<div class="page"><section class="page-hero"><div class="container narrow"><div class="eyebrow">Domande frequenti</div><h1>FAQ</h1><p>Informazioni su misure, lavorazione, lavaggio, spedizione e area rivenditori.</p></div></section><section class="section compact"><div class="container narrow faq">${D.faqs.map(x=>`<details><summary>${x.q}</summary><p>${x.a}</p></details>`).join('')}</div></section></div>`;
  }

  function resellerPage(){
    return `<div class="page"><section class="page-hero"><div class="container editorial-split"><div><div class="eyebrow">Area rivenditori</div><h1>Un catalogo riservato, costruito intorno al tuo negozio.</h1><p>Accesso con credenziali autorizzate, prezzi B2B, sconto personale, storico ordini e riordino rapido.</p><div class="actions"><a class="btn dark" href="#/login">Accedi B2B</a><a class="btn" href="#b2b-form">Richiedi accesso</a></div></div><div class="editorial-image"><img src="assets/images/b2b.svg" alt="Area rivenditori"></div></div></section><section class="section cream"><div class="container"><div class="grid cols-4"><div class="card pad"><h3>Listino riservato</h3><p>Prezzi dedicati visibili solo dopo l’accesso.</p></div><div class="card pad"><h3>Sconto personale</h3><p>Condizioni configurabili per singolo cliente.</p></div><div class="card pad"><h3>Riordino rapido</h3><p>Storico e prodotti acquistati sempre disponibili.</p></div><div class="card pad"><h3>Assistenza</h3><p>Contatto diretto tramite WhatsApp.</p></div></div></div></section><section class="section" id="b2b-form"><div class="container narrow"><div class="section-heading"><div><div class="eyebrow">Candidatura</div><h2>Richiedi l’accesso B2B</h2></div></div><form class="admin-form" id="b2b-request-form"><div class="form-grid">${[
      ['Ragione sociale','text'],['Referente','text'],['Email','email'],['Telefono','tel'],['Partita IVA','text'],['Codice fiscale','text'],['Codice SDI','text'],['PEC','email'],['Indirizzo','text'],['Città','text'],['Provincia','text'],['CAP','text'],['Tipologia attività','text'],['Sito','url'],['Instagram','text'],['Facebook','text']
    ].map(([l,t])=>`<label>${l}<input ${['Ragione sociale','Referente','Email','Telefono'].includes(l)?'required':''} type="${t}" name="${l}"></label>`).join('')}<label class="full">Messaggio<textarea name="Messaggio"></textarea></label></div><button class="btn dark" style="margin-top:18px">Invia richiesta</button></form></div></section></div>`;
  }

  function loginPage(){
    return `<div class="page login-page"><div class="auth-shell login-auth-shell">
      <div class="login-intro">
        <img class="auth-logo" src="assets/images/brand/logo-mark.svg" alt="Logo Calde Nanne di Milly">
        <div class="eyebrow">Accesso riservato</div>
        <h2>Entra nella tua area</h2>
        <p class="muted">Usa una delle credenziali riportate qui sotto per aprire il portale B2C, B2B oppure il CRM amministrativo.</p>
      </div>

      <form id="login-form" class="login-form">
        <label>Email
          <input id="login-email" name="email" type="email" required autocomplete="username" placeholder="Inserisci l’email">
        </label>
        <label>Password
          <span class="login-password-field">
            <input id="login-password" name="password" type="password" required autocomplete="current-password" placeholder="Inserisci la password">
            <button type="button" id="toggle-login-password">Mostra</button>
          </span>
        </label>
        <div class="login-error" id="login-error" role="alert" hidden>Credenziali non riconosciute. Usa uno degli accessi indicati sotto.</div>
        <button class="btn dark block" type="submit">Accedi</button>
      </form>

      <section class="login-credentials">
        <div class="login-credentials-head">
          <div><span>Credenziali disponibili</span><h3>Scegli il tipo di accesso</h3></div>
          <small>Le credenziali sono riportate direttamente perché questa versione utilizza account dimostrativi.</small>
        </div>
        <div class="login-credentials-grid">
          ${Object.entries(ACCESS_CREDENTIALS).map(([role,credential])=>`<article class="${role}">
            <div class="login-role-head"><span>${credential.label}</span><b>${role==='admin'?'CRM':role.toUpperCase()}</b></div>
            <div class="login-credential-row"><small>Email</small><code>${credential.email}</code></div>
            <div class="login-credential-row"><small>Password</small><code>${credential.password}</code></div>
            <button type="button" data-fill-credentials="${role}">Usa queste credenziali</button>
          </article>`).join('')}
        </div>
      </section>

      <a class="login-back-link" href="#/">Torna al sito principale</a>
    </div></div>`;
  }

  function adminLoginPage(){
    const credential=ACCESS_CREDENTIALS.admin;
    return `<div class="page"><div class="auth-shell crm-gate-shell">
      <img class="auth-logo" src="assets/images/brand/logo-mark.svg" alt="Logo Calde Nanne di Milly">
      <div class="eyebrow">Area amministrativa</div>
      <h2>Accedi al CRM</h2>
      <p class="muted">Per entrare nel gestionale utilizza le credenziali amministrative nella pagina di accesso.</p>
      <div class="crm-gate-credentials">
        <div><span>Email</span><code>${credential.email}</code></div>
        <div><span>Password</span><code>${credential.password}</code></div>
      </div>
      <a class="btn dark block" style="margin-top:18px" href="#/login">Vai al login</a>
      <a class="btn light block" style="margin-top:8px" href="#/">Torna al sito</a>
    </div></div>`;
  }

  function currentB2B(){ return state.b2bCustomers.find(x=>x.id===(session.customerId||'b001'))||state.b2bCustomers[0]; }

  function customerIcon(name){
    const icons={
      home:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8"></path><path d="M5 10v11h14V10M9 21v-7h6v7"></path></svg>',
      orders:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l2 4v14H4V7l2-4Z"></path><path d="M4 8h16M9 12h6"></path></svg>',
      saved:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path></svg>',
      address:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12A7 7 0 1 0 5 9c0 5.8 7 12 7 12Z"></path><circle cx="12" cy="9" r="2.5"></circle></svg>',
      profile:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6"></path></svg>',
      support:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13a8 8 0 0 1 16 0"></path><path d="M4 13v5h4v-5H4ZM16 13v5h4v-5h-4ZM16 20c-1 1-2.3 1.5-4 1.5"></path></svg>',
      catalog:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"></path><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21"></path></svg>',
      reorder:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5"></path><path d="M18.4 17A8 8 0 1 1 20 12"></path></svg>',
      documents:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"></path><path d="M14 3v5h5M9 13h6M9 17h6"></path></svg>',
      invoice:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"></path><path d="M9 8h6M9 12h6M9 16h3"></path></svg>',
      history:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2"></path><path d="M4 4v5h5M12 7v5l3 2"></path></svg>',
      tracking:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z"></path><circle cx="7" cy="19" r="2"></circle><circle cx="18" cy="19" r="2"></circle></svg>',
      cart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8h11l1 12h-13l1-12Z"></path><path d="M9 9V6.5a3 3 0 0 1 6 0V9"></path></svg>',
      menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>',
      close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>',
      search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path></svg>',
      download:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5"></path><path d="M5 19h14"></path></svg>',
      chevron:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg>',
      logout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10"></path></svg>',
      plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>'
    };
    return icons[name]||icons.home;
  }

  function customerRole(){
    return session.role==='b2b'?'b2b':'b2c';
  }

  function customerProfile(){
    return state.customerPortal[customerRole()].profile;
  }

  function customerAddresses(){
    return state.customerPortal[customerRole()].addresses;
  }

  function customerOrdersForSession(){
    const portal=state.customerPortal[customerRole()];
    const ids=portal.orderIds||[];
    return ids.map(id=>state.orders.find(order=>order.id===id)).filter(Boolean);
  }

  function customerOrderItems(order){
    const eligible=order.channel==='B2B'?state.products.filter(product=>product.b2bEnabled):state.products;
    if(!eligible.length)return[];
    const seed=Number((order.id.match(/\d+/g)||['1']).join('').slice(-5));
    const lineCount=Math.max(1,Math.min(Number(order.items||1),4));
    const quantities=Array(lineCount).fill(1);
    let remaining=Math.max(0,Number(order.items||1)-lineCount);
    let qIndex=0;
    while(remaining>0){quantities[qIndex%lineCount]+=1;qIndex+=1;remaining-=1}
    return quantities.map((qty,index)=>{
      const product=eligible[(seed+index*3)%eligible.length];
      const customer=currentB2B();
      const base=order.channel==='B2B'
        ? Number(product.b2b||product.price)*(1-(isDiscountValid(customer)?Number(customer.discount||0):0)/100)
        : Number(product.promo||product.price);
      return {product,qty,unitPrice:base,size:product.sizes[(seed+index)%product.sizes.length],color:product.colors[(seed+index)%product.colors.length]};
    });
  }

  function customerOrderTotals(order){
    const items=customerOrderItems(order);
    const productsSubtotal=items.reduce((sum,item)=>sum+item.unitPrice*item.qty,0);
    let shipping=order.channel==='B2B'?0:(productsSubtotal>=89?0:6.9);
    let discount=Math.max(0,productsSubtotal+shipping-Number(order.total||0));
    if(Number(order.total||0)>productsSubtotal+shipping)shipping+=Number(order.total)-productsSubtotal-shipping;
    return {items,productsSubtotal,shipping,discount,total:Number(order.total||0)};
  }

  function customerOrderProgress(order){
    const steps=['Nuovo','Pagato','In preparazione','Spedito','Consegnato'];
    const map={
      'Pagamento in attesa':0,'Confermato':1,'Pronto':2,'Completato':4,
      'Annullato':-1,'Rimborsato':-1
    };
    const index=steps.includes(order.status)?steps.indexOf(order.status):(map[order.status]??0);
    return {steps,index};
  }

  function customerPortalNav(role){
    return role==='b2b'
      ? [
          ['overview','Panoramica','home'],
          ['catalog','Catalogo B2B','catalog','route'],
          ['orders','Ordini in corso','orders'],
          ['history','Storico ordini','history'],
          ['reorder','Riordino','reorder'],
          ['saved','Salvati','saved'],
          ['invoices','Fatture','invoice'],
          ['documents','Documenti','documents'],
          ['addresses','Indirizzi','address'],
          ['profile','Profilo','profile'],
          ['support','Assistenza','support']
        ]
      : [
          ['overview','Panoramica','home'],
          ['orders','Ordini in corso','orders'],
          ['history','Storico ordini','history'],
          ['saved','Salvati','saved'],
          ['addresses','Indirizzi','address'],
          ['profile','Profilo','profile'],
          ['support','Assistenza','support']
        ];
  }

  function customerPortalHeader(role,active){
    const profile=state.customerPortal[role].profile;
    const company=role==='b2b'?profile.company:`${profile.firstName} ${profile.lastName}`;
    const label=role==='b2b'?'Area rivenditore':'Area cliente';
    const nav=customerPortalNav(role);
    const links=nav.slice(0,role==='b2b'?7:5);
    return `<header class="customer-header">
      <div class="customer-header-main">
        <a class="customer-brand" href="#/account"><img src="assets/images/brand/logo-mark.svg" alt="Calde Nanne di Milly"><div><strong>Calde Nanne di Milly</strong><span>${label}</span></div></a>
        <nav class="customer-desktop-nav" aria-label="${label}">${links.map(([id,text,icon,type])=>type==='route'
          ?`<a href="#/shop-b2b" class="${route()==='/shop-b2b'?'active':''}">${customerIcon(icon)}<span>${text}</span></a>`
          :`<button data-account-tab="${id}" class="${route()==='/account'&&active===id?'active':''}">${customerIcon(icon)}<span>${text}</span></button>`
        ).join('')}</nav>
        <div class="customer-header-actions">
          ${role==='b2b'?`<div class="customer-company-chip"><span>Rivenditore</span><strong>${company}</strong></div>`:`<div class="customer-name-chip"><span>Ciao</span><strong>${profile.firstName}</strong></div>`}
          <a class="customer-header-link customer-site-button" href="#/" aria-label="Torna al sito principale">${customerIcon('home')}<span>Sito</span></a>
          <a class="customer-cart-button" href="#/carrello" aria-label="Carrello">${customerIcon('cart')}${cartCount()?`<span>${cartCount()}</span>`:''}</a>
          <button class="customer-header-link customer-logout-button" id="customer-logout" aria-label="Esci dall’account">${customerIcon('logout')}<span>Esci</span></button>
          <button class="customer-menu-toggle" id="customer-menu-toggle" aria-label="Apri menu">${customerIcon('menu')}</button>
        </div>
      </div>
    </header>
    <div class="customer-mobile-menu" id="customer-mobile-menu">
      <div class="customer-mobile-identity"><span>${label}</span><strong>${company}</strong></div>
      <nav>${nav.map(([id,text,icon,type])=>type==='route'
        ?`<a href="#/shop-b2b">${customerIcon(icon)}<span>${text}</span></a>`
        :`<button data-account-tab="${id}">${customerIcon(icon)}<span>${text}</span></button>`
      ).join('')}</nav>
      <div class="customer-mobile-footer">
        <a href="#/">${customerIcon('home')} Sito</a>
        <a href="#/carrello">${customerIcon('cart')} Carrello</a>
        <button id="customer-mobile-logout">${customerIcon('logout')} Esci</button>
      </div>
    </div>`;
  }

  function customerPortalShell(content,role=customerRole(),active=accountTab){
    const catalogActive=route()==='/shop-b2b';
    return `<div class="customer-portal ${role}">
      ${customerPortalHeader(role,active)}
      <main class="customer-main">${content}</main>
      <nav class="customer-mobile-tabbar" aria-label="Navigazione rapida">
        <button data-account-tab="overview" class="${route()==='/account'&&active==='overview'?'active':''}">${customerIcon('home')}<span>Home</span></button>
        ${role==='b2b'
          ?`<a href="#/shop-b2b" class="${catalogActive?'active':''}">${customerIcon('catalog')}<span>Catalogo</span></a>`
          :`<button data-account-tab="saved" class="${route()==='/account'&&active==='saved'?'active':''}">${customerIcon('saved')}<span>Salvati</span></button>`}
        <button data-account-tab="orders" class="${route()==='/account'&&['orders','history'].includes(active)?'active':''}">${customerIcon('orders')}<span>Ordini</span></button>
        <button type="button" id="customer-bottom-menu">${customerIcon('menu')}<span>Menu</span></button>
      </nav>
    </div>`;
  }

  function customerOrderGroup(order){
    if(['Annullato','Rimborsato'].includes(order.status))return 'cancelled';
    if(['Consegnato','Completato'].includes(order.status))return 'history';
    return 'active';
  }

  function customerTrackingInfo(order){
    const progress=customerOrderProgress(order);
    if(progress.index<0)return {percent:0,label:order.status,tracking:'Non disponibile'};
    const percent=Math.max(8,Math.min(100,(progress.index+1)/progress.steps.length*100));
    const next=progress.steps[Math.min(progress.index+1,progress.steps.length-1)];
    const tracking=['Spedito','Consegnato','Completato'].includes(order.status)
      ?`CNM${order.id.replace(/\D/g,'').slice(-8)}`
      :'In attesa di affidamento al corriere';
    return {
      percent,
      label:progress.index>=progress.steps.length-1?'Ordine completato':`Prossimo passaggio: ${next}`,
      tracking
    };
  }

  function addDaysToItalianDate(dateString,days){
    const [day,month,year]=String(dateString).split('/').map(Number);
    const date=new Date(year||2026,(month||1)-1,day||1);
    date.setDate(date.getDate()+days);
    return date.toLocaleDateString('it-IT');
  }

  function customerInvoices(){
    const profile=state.customerPortal.b2b.profile;
    const vatRate=state.finance?.regime==='ordinary'?Number(state.finance.vatRate||22):0;
    const meta=state.finance.invoiceMeta||{};
    return customerOrdersForSession()
      .filter(order=>!['Annullato','Rimborsato'].includes(order.status))
      .map(order=>{
        const gross=Number(order.total||0);
        const vat=vatRate?gross*vatRate/(100+vatRate):0;
        const net=gross-vat;
        const suffix=order.id.split('-').pop();
        const paidByOrder=['Pagato','In preparazione','Pronto','Spedito','Consegnato','Completato'].includes(order.status)&&order.payment!=='Da concordare';
        const stored=meta[order.id]||{};
        return {
          id:`inv-${order.id}`,
          number:stored.number||`FT-2026-${suffix}`,
          orderId:order.id,
          date:stored.date||order.date,
          dueDate:stored.dueDate||addDaysToItalianDate(order.date,30),
          customer:profile.company,
          customerEmail:profile.email,
          customerPhone:profile.phone,
          net,
          vat,
          vatRate,
          total:gross,
          status:stored.status||(paidByOrder?'Pagata':'Da saldare'),
          payment:stored.payment||order.payment,
          notes:stored.notes||'Grazie per aver scelto Calde Nanne di Milly.',
          sentAt:stored.sentAt||'',
          sentVia:stored.sentVia||'',
          paidAt:stored.paidAt||''
        };
      });
  }

  function saveInvoiceMeta(invoice,changes={}){
    const current=state.finance.invoiceMeta[invoice.orderId]||{};
    state.finance.invoiceMeta[invoice.orderId]={...current,...changes};
    save();
  }

  function latin1Text(value){
    return String(value??'')
      .replace(/[’‘]/g,"'")
      .replace(/[“”]/g,'"')
      .replace(/[–—]/g,'-')
      .replace(/€/g,'EUR')
      .replace(/[^\x20-\xFF]/g,'?');
  }

  function pdfEscape(value){
    return latin1Text(value).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
  }

  function pdfText(text,x,y,size=10,font='F1',color='0.08 0.06 0.06'){
    return `${color} rg BT /${font} ${size} Tf ${x} ${y} Td (${pdfEscape(text)}) Tj ET\n`;
  }

  function pdfLine(x1,y1,x2,y2,width=.7,gray=.82){
    return `${gray} G ${width} w ${x1} ${y1} m ${x2} ${y2} l S\n`;
  }

  function pdfRect(x,y,w,h,fillGray=.95,strokeGray=.85){
    return `${fillGray} g ${strokeGray} G ${x} ${y} ${w} ${h} re B\n`;
  }

  function createInvoicePdfBlob(invoice){
    const order=state.orders.find(item=>item.id===invoice.orderId);
    if(!order)return null;
    const totals=customerOrderTotals(order);
    const seller=state.settings||{};
    const buyer=state.customerPortal.b2b.profile;
    const rows=totals.items.slice(0,10);
    let content='';

    // Header beige + brand.
    content+='0.88 0.79 0.65 rg 0 742 595 100 re f\n';
    content+=pdfText('CALDE NANNE DI MILLY',42,808,17,'F2');
    content+=pdfText('Comfort tessile artigianale per cani e gatti',42,789,8,'F1');
    content+=pdfText('FATTURA',431,806,24,'F2');
    content+=pdfText(invoice.number,452,784,10,'F1');

    // Metadata.
    content+=pdfRect(42,671,245,54,.97,.86);
    content+=pdfText('DATA EMISSIONE',55,707,7,'F2','0.38 0.29 0.20');
    content+=pdfText(invoice.date,55,689,11,'F1');
    content+=pdfText('SCADENZA',166,707,7,'F2','0.38 0.29 0.20');
    content+=pdfText(invoice.dueDate,166,689,11,'F1');

    content+=pdfRect(307,671,246,54,.97,.86);
    content+=pdfText('ORDINE',320,707,7,'F2','0.38 0.29 0.20');
    content+=pdfText(invoice.orderId,320,689,11,'F1');
    content+=pdfText('STATO',440,707,7,'F2','0.38 0.29 0.20');
    content+=pdfText(invoice.status,440,689,11,'F1');

    // Seller / customer.
    content+=pdfText('FORNITORE',42,640,8,'F2','0.38 0.29 0.20');
    content+=pdfText(seller.businessName||'Calde Nanne di Milly',42,621,11,'F2');
    content+=pdfText(seller.address||'[INDIRIZZO DA INSERIRE]',42,604,8);
    content+=pdfText(`P. IVA: ${seller.vat||'[PARTITA IVA DA INSERIRE]'}`,42,589,8);
    content+=pdfText(`Email: ${seller.email||'[EMAIL DA INSERIRE]'}`,42,574,8);

    content+=pdfText('CLIENTE',307,640,8,'F2','0.38 0.29 0.20');
    content+=pdfText(buyer.company,307,621,11,'F2');
    content+=pdfText(`Referente: ${buyer.contact}`,307,604,8);
    content+=pdfText(`P. IVA: ${buyer.vat}`,307,589,8);
    content+=pdfText(`SDI: ${buyer.sdi}  PEC: ${buyer.pec}`,307,574,8);

    // Table header.
    const tableTop=538;
    content+='0.12 0.10 0.10 rg 42 510 511 28 re f\n';
    content+=pdfText('DESCRIZIONE',54,520,8,'F2','1 1 1');
    content+=pdfText('QTA',366,520,8,'F2','1 1 1');
    content+=pdfText('PREZZO',418,520,8,'F2','1 1 1');
    content+=pdfText('TOTALE',497,520,8,'F2','1 1 1');

    let y=487;
    rows.forEach((item,index)=>{
      if(index%2===0)content+='0.98 g 42 '+(y-8)+' 511 29 re f\n';
      const description=`${item.product.name} - ${item.size}, ${item.color}`.slice(0,49);
      content+=pdfText(description,54,y,8.5);
      content+=pdfText(String(item.qty),371,y,8.5);
      content+=pdfText(euro(item.unitPrice).replace('€','EUR'),414,y,8.5);
      content+=pdfText(euro(item.unitPrice*item.qty).replace('€','EUR'),491,y,8.5);
      content+=pdfLine(42,y-12,553,y-12,.35,.9);
      y-=30;
    });

    // Totals box.
    const totalsY=Math.max(72,y-115);
    content+=pdfRect(330,totalsY,223,105,.97,.84);
    content+=pdfText('Imponibile',346,totalsY+78,9);
    content+=pdfText(euro(invoice.net).replace('€','EUR'),474,totalsY+78,9,'F2');
    content+=pdfText(`IVA ${invoice.vatRate}%`,346,totalsY+55,9);
    content+=pdfText(euro(invoice.vat).replace('€','EUR'),474,totalsY+55,9,'F2');
    content+=pdfLine(345,totalsY+39,538,totalsY+39,1,.7);
    content+=pdfText('TOTALE',346,totalsY+17,12,'F2');
    content+=pdfText(euro(invoice.total).replace('€','EUR'),466,totalsY+17,12,'F2');

    // Payment and notes.
    content+=pdfText('PAGAMENTO',42,totalsY+82,8,'F2','0.38 0.29 0.20');
    content+=pdfText(invoice.payment,42,totalsY+63,10);
    content+=pdfText('NOTE',42,totalsY+37,8,'F2','0.38 0.29 0.20');
    content+=pdfText(String(invoice.notes||'').slice(0,57),42,totalsY+19,8);

    // Footer.
    content+='0.88 0.79 0.65 rg 0 0 595 55 re f\n';
    content+=pdfText('Calde Nanne di Milly',42,32,9,'F2');
    content+=pdfText('Documento generato dal gestionale commerciale',380,32,7);

    const objects=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
    ];

    let pdf='%PDF-1.4\n';
    const offsets=[0];
    objects.forEach((object,index)=>{
      offsets.push(pdf.length);
      pdf+=`${index+1} 0 obj\n${object}\nendobj\n`;
    });
    const xref=pdf.length;
    pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach(offset=>pdf+=`${String(offset).padStart(10,'0')} 00000 n \n`);
    pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

    const bytes=new Uint8Array(pdf.length);
    for(let index=0;index<pdf.length;index+=1)bytes[index]=pdf.charCodeAt(index)&255;
    return new Blob([bytes],{type:'application/pdf'});
  }

  function downloadBlob(blob,filename){
    if(!blob)return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=filename;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1200);
  }

  function downloadCustomerPdf(filename,title,lines){
    const contentLines=[title,...lines];
    let content='';
    content+='0.88 0.79 0.65 rg 0 760 595 82 re f\n';
    content+=pdfText(contentLines[0],42,800,18,'F2');
    let y=735;
    contentLines.slice(1,43).forEach(line=>{
      content+=pdfText(line,50,y,9);
      y-=16;
    });
    const objects=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
    ];
    let pdf='%PDF-1.4\n';
    const offsets=[0];
    objects.forEach((object,index)=>{offsets.push(pdf.length);pdf+=`${index+1} 0 obj\n${object}\nendobj\n`});
    const xref=pdf.length;
    pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach(offset=>pdf+=`${String(offset).padStart(10,'0')} 00000 n \n`);
    pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes=new Uint8Array(pdf.length);
    for(let index=0;index<pdf.length;index+=1)bytes[index]=pdf.charCodeAt(index)&255;
    downloadBlob(new Blob([bytes],{type:'application/pdf'}),filename);
  }

  function downloadInvoice(invoice){
    downloadBlob(createInvoicePdfBlob(invoice),`${invoice.number}.pdf`);
  }

  async function shareInvoicePdf(invoice){
    const blob=createInvoicePdfBlob(invoice);
    if(!blob)return false;
    const file=new File([blob],`${invoice.number}.pdf`,{type:'application/pdf'});
    if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
      try{
        await navigator.share({
          title:`Fattura ${invoice.number}`,
          text:`Fattura ${invoice.number} di Calde Nanne di Milly`,
          files:[file]
        });
        saveInvoiceMeta(invoice,{sentAt:new Date().toLocaleDateString('it-IT'),sentVia:'Condivisione'});
        return true;
      }catch(error){
        if(error?.name==='AbortError')return false;
      }
    }
    downloadBlob(blob,`${invoice.number}.pdf`);
    return false;
  }

  function invoiceEmailBody(invoice){
    return [
      `Buongiorno,`,
      ``,
      `in allegato la fattura ${invoice.number}, relativa all’ordine ${invoice.orderId}.`,
      `Importo totale: ${euro(invoice.total)}.`,
      `Scadenza: ${invoice.dueDate}.`,
      ``,
      `Cordiali saluti,`,
      `Calde Nanne di Milly`
    ].join('\n');
  }

  function sendInvoiceByEmail(invoice){
    downloadInvoice(invoice);
    const subject=encodeURIComponent(`Fattura ${invoice.number} - Calde Nanne di Milly`);
    const body=encodeURIComponent(invoiceEmailBody(invoice));
    saveInvoiceMeta(invoice,{sentAt:new Date().toLocaleDateString('it-IT'),sentVia:'Email'});
    window.location.href=`mailto:${encodeURIComponent(invoice.customerEmail||'')}?subject=${subject}&body=${body}`;
    toast('PDF scaricato: allegalo alla bozza email aperta');
  }

  function sendInvoiceByWhatsApp(invoice){
    downloadInvoice(invoice);
    const phone=String(invoice.customerPhone||'').replace(/\D/g,'');
    const message=encodeURIComponent(`Buongiorno, ti invio la fattura ${invoice.number} relativa all’ordine ${invoice.orderId}, totale ${euro(invoice.total)}, scadenza ${invoice.dueDate}. Il PDF è stato scaricato ed è pronto per essere allegato.`);
    saveInvoiceMeta(invoice,{sentAt:new Date().toLocaleDateString('it-IT'),sentVia:'WhatsApp'});
    window.open(`https://wa.me/${phone}?text=${message}`,'_blank','noopener');
    toast('PDF scaricato: allegalo alla conversazione WhatsApp');
  }

  function customerPageHeader(kicker,title,description,actions=''){
    return `<div class="customer-page-head"><div><span>${kicker}</span><h1>${title}</h1><p>${description}</p></div>${actions?`<div class="customer-page-actions">${actions}</div>`:''}</div>`;
  }

  function customerOrderCard(order,compact=false){
    const totals=customerOrderTotals(order);
    const first=totals.items[0];
    const tracking=customerTrackingInfo(order);
    const group=customerOrderGroup(order);
    return `<article class="customer-order-card ${compact?'compact':''}">
      <button class="customer-order-open" data-customer-order="${order.id}" aria-label="Apri ordine ${order.id}">
        <div class="customer-order-image">${first?`<img src="${img(first.product)}" alt="">`:customerIcon('orders')}</div>
        <div class="customer-order-main">
          <div><strong>${order.id}</strong><span>${order.date}</span></div>
          <h3>${totals.items.map(item=>item.product.name).slice(0,2).join(', ')}${totals.items.length>2?'…':''}</h3>
          <p>${order.items} ${order.items===1?'articolo':'articoli'} · ${order.payment}</p>
        </div>
        <div class="customer-order-side"><span class="status ${statusClass(order.status)}">${order.status}</span><strong>${euro(order.total)}</strong>${customerIcon('chevron')}</div>
      </button>
      ${group==='active'?`<div class="customer-order-progress"><div><i style="width:${tracking.percent}%"></i></div><span>${tracking.label}</span>${['Spedito'].includes(order.status)?`<b>${tracking.tracking}</b>`:''}</div>`:''}
      ${compact?'':`<div class="customer-order-actions"><button data-customer-order="${order.id}">Dettagli</button><button data-reorder-order="${order.id}">${customerIcon('reorder')} Riordina</button><button data-download-order="${order.id}">${customerIcon('download')} Riepilogo</button></div>`}
    </article>`;
  }

  function customerProductCard(product,b2b=false){
    const customer=currentB2B();
    const price=b2b?Number(product.b2b||product.price)*(1-(isDiscountValid(customer)?customer.discount:0)/100):Number(product.promo||product.price);
    return `<article class="customer-product-card">
      <div class="customer-product-media">
        <img src="${img(product)}" alt="${product.name}">
        ${product.badge?`<span>${product.badge}</span>`:''}
        <button class="customer-save-button ${favorites.includes(product.id)?'saved':''}" data-fav="${product.id}" aria-label="Salva ${product.name}">${customerIcon('saved')}</button>
      </div>
      <div class="customer-product-body"><small>${product.category}</small><h3>${product.name}</h3><p>${product.material}</p><div class="customer-product-bottom"><strong>${euro(price)}</strong><div><button data-customer-product="${product.id}" data-product-b2b="${b2b}">Dettagli</button><button class="primary" data-quick="${product.id}" data-b2b="${b2b}">Aggiungi</button></div></div></div>
    </article>`;
  }

  function customerOverview(role){
    const profile=state.customerPortal[role].profile;
    const orders=customerOrdersForSession();
    const total=orders.filter(order=>!['Annullato','Rimborsato'].includes(order.status)).reduce((sum,order)=>sum+Number(order.total||0),0);
    const active=orders.filter(order=>customerOrderGroup(order)==='active');
    const history=orders.filter(order=>customerOrderGroup(order)==='history');
    const invoices=role==='b2b'?customerInvoices():[];
    const suggested=state.products.filter(product=>role==='b2b'?product.b2bEnabled:true).slice(0,4);
    if(role==='b2b'){
      const customer=currentB2B();
      return `${customerPageHeader('Area rivenditore',`Buonasera, ${profile.contact}.`,'Ordini, condizioni commerciali e riassortimenti in un unico spazio.',`<a class="btn dark small" href="#/shop-b2b">Apri catalogo B2B</a>`)}
        <section class="customer-commercial-banner"><div><span>Condizioni commerciali</span><h2>${profile.company}</h2><p>Listino riservato attivo fino al ${customer.end}.</p></div><div><span>Sconto personale</span><strong>${isDiscountValid(customer)?customer.discount:0}%</strong></div><div><span>Ordine minimo</span><strong>${euro(customer.minOrder)}</strong></div><button data-account-tab="profile">Dati aziendali ${customerIcon('chevron')}</button></section>
        <div class="customer-metric-grid"><article><span>Ordini in corso</span><strong>${active.length}</strong><small>Da monitorare</small></article><article><span>Storico ordini</span><strong>${history.length}</strong><small>${euro(total)} acquistato</small></article><article><span>Prodotti salvati</span><strong>${favorites.length}</strong><small>Pronti per il prossimo ordine</small></article><article><span>Fatture</span><strong>${invoices.length}</strong><small>Scaricabili in PDF</small></article></div>
        <div class="customer-dashboard-grid">
          <section class="customer-panel wide"><div class="customer-panel-head"><div><span>Attività recente</span><h2>Ultimi ordini</h2></div><button data-account-tab="orders">Vedi tutti</button></div><div class="customer-order-list">${orders.slice(0,3).map(order=>customerOrderCard(order,true)).join('')}</div></section>
          <section class="customer-panel"><div class="customer-panel-head"><div><span>Riordino</span><h2>Acquista di nuovo</h2></div><button data-account-tab="reorder">Apri</button></div><div class="customer-reorder-products">${suggested.slice(0,3).map(product=>`<article><img src="${img(product)}" alt=""><div><strong>${product.name}</strong><span>${euro(Number(product.b2b||product.price)*(1-(isDiscountValid(customer)?customer.discount:0)/100))}</span></div><button data-quick="${product.id}" data-b2b="true">${customerIcon('plus')}</button></article>`).join('')}</div></section>
        </div>`;
    }
    return `${customerPageHeader('Area cliente',`Ciao, ${profile.firstName}.`,'Segui i tuoi ordini, salva i prodotti e gestisci i dati di consegna.',`<a class="btn dark small" href="#/shop">Continua gli acquisti</a>`)}
      <div class="customer-metric-grid"><article><span>Ordini in corso</span><strong>${active.length}</strong><small>Segui lo stato</small></article><article><span>Storico ordini</span><strong>${history.length}</strong><small>${euro(total)} acquistato</small></article><article><span>Prodotti salvati</span><strong>${favorites.length}</strong><small>La tua selezione</small></article><article><span>Indirizzi</span><strong>${customerAddresses().length}</strong><small>Indirizzi disponibili</small></article></div>
      <div class="customer-dashboard-grid">
        <section class="customer-panel wide"><div class="customer-panel-head"><div><span>I tuoi acquisti</span><h2>Ordini recenti</h2></div><button data-account-tab="orders">Vedi tutti</button></div><div class="customer-order-list">${orders.slice(0,3).map(order=>customerOrderCard(order,true)).join('')}</div></section>
        <section class="customer-panel"><div class="customer-panel-head"><div><span>Azioni rapide</span><h2>Cosa vuoi fare?</h2></div></div><div class="customer-quick-actions"><a href="#/shop">${customerIcon('catalog')}<span><strong>Esplora lo shop</strong><small>Scopri prodotti e collezioni</small></span>${customerIcon('chevron')}</a><button data-account-tab="saved">${customerIcon('saved')}<span><strong>Prodotti salvati</strong><small>Ritrova la tua selezione</small></span>${customerIcon('chevron')}</button><button data-account-tab="support">${customerIcon('support')}<span><strong>Hai bisogno di aiuto?</strong><small>Contatta l’assistenza</small></span>${customerIcon('chevron')}</button></div></section>
      </div>
      <section class="customer-panel customer-suggestions"><div class="customer-panel-head"><div><span>Scelti per te</span><h2>Potrebbero piacerti</h2></div><a href="#/shop">Vedi lo shop</a></div><div class="customer-product-grid">${suggested.map(product=>customerProductCard(product,false)).join('')}</div></section>`;
  }

  function customerOrdersPage(role,initialScope='active'){
    const orders=customerOrdersForSession();
    const active=orders.filter(order=>customerOrderGroup(order)==='active');
    const history=orders.filter(order=>customerOrderGroup(order)==='history');
    const cancelled=orders.filter(order=>customerOrderGroup(order)==='cancelled');
    const scope=initialScope==='history'?'history':'active';
    const title=scope==='history'?'Storico ordini':'Ordini in corso';
    const description=scope==='history'
      ?'Consulta gli acquisti conclusi, apri i dettagli e ripeti un ordine precedente.'
      :'Controlla in tempo reale preparazione, spedizione, tracking e pagamento.';
    return `${customerPageHeader('Acquisti',title,description)}
      <div class="customer-order-summary">
        <button data-order-scope="active" class="${scope==='active'?'active':''}"><span>In corso</span><strong>${active.length}</strong></button>
        <button data-order-scope="history" class="${scope==='history'?'active':''}"><span>Storico</span><strong>${history.length}</strong></button>
        <button data-order-scope="all"><span>Tutti</span><strong>${orders.length}</strong></button>
        <button data-order-scope="cancelled"><span>Annullati</span><strong>${cancelled.length}</strong></button>
      </div>
      <div class="customer-order-toolbar"><label>${customerIcon('search')}<input id="customer-order-search" type="search" placeholder="Cerca numero, data o stato"></label><select id="customer-order-filter"><option value="">Tutti gli stati</option>${[...new Set(orders.map(order=>order.status))].map(status=>`<option>${status}</option>`).join('')}</select></div>
      <div class="customer-orders-grid" id="customer-orders-grid">${orders.map(order=>`<div data-customer-order-row="${safeAttr(`${order.id} ${order.status} ${order.date}`.toLowerCase())}" data-order-group="${customerOrderGroup(order)}" data-order-status="${safeAttr(order.status)}" ${customerOrderGroup(order)!==scope?'hidden':''}>${customerOrderCard(order)}</div>`).join('')}</div>
      <div class="customer-order-empty-filter" id="customer-order-empty-filter" hidden><h2>Nessun ordine trovato</h2><p>Modifica la ricerca oppure seleziona un’altra sezione.</p></div>`;
  }

  function customerSavedPage(role){
    const products=favorites.map(findProduct).filter(product=>product&&(role!=='b2b'||product.b2bEnabled));
    return `${customerPageHeader('La tua selezione','Prodotti salvati','Ritrova rapidamente gli articoli che hai messo da parte.',`<a class="btn dark small" href="${role==='b2b'?'#/shop-b2b':'#/shop'}">Aggiungi prodotti</a>`)}
      ${products.length?`<div class="customer-product-grid">${products.map(product=>customerProductCard(product,role==='b2b')).join('')}</div>`:`<div class="customer-empty"><div>${customerIcon('saved')}</div><h2>Nessun prodotto salvato</h2><p>Usa il cuore presente sulle schede prodotto per costruire la tua selezione.</p><a class="btn dark" href="${role==='b2b'?'#/shop-b2b':'#/shop'}">Vai al catalogo</a></div>`}`;
  }

  function customerAddressesPage(role){
    const addresses=customerAddresses();
    return `${customerPageHeader('Consegne','Indirizzi','Gestisci gli indirizzi utilizzati per spedizione e fatturazione.',`<button class="btn dark small" data-add-customer-address>${customerIcon('plus')} Nuovo indirizzo</button>`)}
      <div class="customer-address-grid">${addresses.map(address=>`<article class="customer-address-card ${address.default?'default':''}"><div class="customer-address-head"><span>${customerIcon('address')}</span><div><strong>${address.label}</strong>${address.default?'<small>Predefinito</small>':''}</div></div><p><strong>${address.recipient}</strong><br>${address.address}<br>${address.zip} ${address.city} (${address.province})</p><div><button data-edit-customer-address="${address.id}">Modifica</button><button data-delete-customer-address="${address.id}">Elimina</button></div></article>`).join('')}</div>`;
  }

  function customerProfilePage(role){
    const profile=state.customerPortal[role].profile;
    if(role==='b2b'){
      return `${customerPageHeader('Account rivenditore','Profilo aziendale','Aggiorna i riferimenti commerciali e i dati di fatturazione.')}
        <form class="customer-profile-form" id="customer-profile-form"><section><div class="customer-form-head"><span>Dati attività</span><h2>Azienda e referente</h2></div><div class="form-grid"><label>Ragione sociale<input name="company" value="${safeAttr(profile.company)}"></label><label>Referente<input name="contact" value="${safeAttr(profile.contact)}"></label><label>Email ordini<input type="email" name="email" value="${safeAttr(profile.email)}"></label><label>Telefono<input name="phone" value="${safeAttr(profile.phone)}"></label></div></section><section><div class="customer-form-head"><span>Fatturazione</span><h2>Dati fiscali</h2></div><div class="form-grid"><label>Partita IVA<input name="vat" value="${safeAttr(profile.vat)}"></label><label>Codice fiscale<input name="taxCode" value="${safeAttr(profile.taxCode)}"></label><label>Codice SDI<input name="sdi" value="${safeAttr(profile.sdi)}"></label><label>PEC<input name="pec" value="${safeAttr(profile.pec)}"></label></div></section><button class="btn dark">Salva profilo</button></form>`;
    }
    return `${customerPageHeader('Account cliente','Profilo personale','Aggiorna i tuoi dati e le preferenze di comunicazione.')}
      <form class="customer-profile-form" id="customer-profile-form"><section><div class="customer-form-head"><span>Dati personali</span><h2>Informazioni account</h2></div><div class="form-grid"><label>Nome<input name="firstName" value="${safeAttr(profile.firstName)}"></label><label>Cognome<input name="lastName" value="${safeAttr(profile.lastName)}"></label><label>Email<input type="email" name="email" value="${safeAttr(profile.email)}"></label><label>Telefono<input name="phone" value="${safeAttr(profile.phone)}"></label><label>Data di nascita<input type="date" name="birthDate" value="${safeAttr(profile.birthDate)}"></label><label class="customer-checkbox"><span><input type="checkbox" name="newsletter" ${profile.newsletter?'checked':''}> Ricevi novità e disponibilità</span></label></div></section><button class="btn dark">Salva profilo</button></form>`;
  }

  function customerSupportPage(role){
    return `${customerPageHeader('Assistenza','Come possiamo aiutarti?','Contattaci indicando, quando disponibile, il numero dell’ordine.')}
      <div class="customer-support-grid"><section class="customer-panel"><div class="customer-support-icon">${customerIcon('support')}</div><h2>WhatsApp</h2><p>Il canale più rapido per misure, prodotti, personalizzazioni e ordini.</p><a class="btn dark block" href="${D.brand.whatsappUrl}" target="_blank" rel="noopener">Apri WhatsApp</a></section><section class="customer-panel wide"><div class="customer-panel-head"><div><span>Richiesta</span><h2>Invia un messaggio</h2></div></div><form id="customer-support-form"><div class="form-grid"><label>Argomento<select name="subject"><option>Informazioni su un ordine</option><option>Prodotto o misura</option><option>Personalizzazione</option>${role==='b2b'?'<option>Condizioni commerciali</option><option>Documenti</option>':''}</select></label><label>Numero ordine<input name="order" placeholder="Es. CN-2026-0108"></label><label class="full">Messaggio<textarea required name="message"></textarea></label></div><button class="btn dark" style="margin-top:14px">Invia richiesta</button></form></section></div>`;
  }

  function openReorderReview(order){
    const items=customerOrderItems(order);
    const isB2B=order.channel==='B2B';
    const customer=currentB2B();
    const livePrice=product=>isB2B
      ? Number(product.b2b||product.price)*(1-(isDiscountValid(customer)?Number(customer.discount||0):0)/100)
      : Number(product.promo||product.price);

    showModal(`Rivedi ordine ${order.id}`,`<div class="reorder-review">
      <div class="reorder-review-summary">
        <div><span>Ordine originale</span><strong>${order.id}</strong><small>${order.date} · ${order.items} articoli · ${order.payment}</small></div>
        <div><span>Totale originale</span><strong>${euro(order.total)}</strong></div>
      </div>

      <div class="reorder-review-note">Controlla prodotti e quantità prima di procedere. Il nuovo carrello utilizzerà prezzi e disponibilità attuali.</div>

      <div class="reorder-review-list">
        ${items.map((item,index)=>{
          const available=Math.max(0,Number(item.product.stock||0)-Number(item.product.reserved||0));
          const quantity=available>0?Math.min(item.qty,available):0;
          const price=livePrice(item.product);
          return `<article class="reorder-review-line ${available===0?'unavailable':''}" data-reorder-line data-unit-price="${price}" data-product-id="${item.product.id}" data-size="${safeAttr(item.size)}" data-color="${safeAttr(item.color)}">
            <label class="reorder-review-check">
              <input class="reorder-line-check" type="checkbox" ${available>0?'checked':'disabled'} aria-label="Seleziona ${safeAttr(item.product.name)}">
            </label>
            <img src="${img(item.product)}" alt="${safeAttr(item.product.name)}">
            <div class="reorder-review-product">
              <strong>${item.product.name}</strong>
              <span>${item.size} · ${item.color}</span>
              <small class="${available>0?'':'negative'}">${available>0?`${available} disponibili`:'Non disponibile'}</small>
            </div>
            <label class="reorder-review-quantity"><span>Quantità</span><input class="reorder-line-qty" type="number" min="1" max="${Math.max(1,available)}" value="${Math.max(1,quantity)}" ${available===0?'disabled':''}></label>
            <div class="reorder-review-price"><span>${euro(price)} cad.</span><strong data-reorder-line-total>${euro(price*Math.max(1,quantity))}</strong></div>
          </article>`;
        }).join('')}
      </div>

      <div class="reorder-review-footer">
        <div class="reorder-review-total"><span><b id="reorder-selected-count">0</b> articoli selezionati</span><strong id="reorder-estimated-total">${euro(0)}</strong><small>Totale stimato ai prezzi attuali</small></div>
        <div class="reorder-review-actions">
          <button class="btn light" type="button" data-close-modal>Annulla</button>
          <button class="btn dark" type="button" id="confirm-reviewed-reorder">${customerIcon('cart')} Aggiungi selezionati al carrello</button>
        </div>
      </div>
    </div>`);

    const updateReview=()=>{
      let count=0;
      let total=0;
      $$('.reorder-review-line').forEach(line=>{
        const checkbox=$('.reorder-line-check',line);
        const quantityInput=$('.reorder-line-qty',line);
        const quantity=Math.max(1,Number(quantityInput?.value||1));
        const unitPrice=Number(line.dataset.unitPrice||0);
        const selected=Boolean(checkbox?.checked&&!checkbox.disabled);
        quantityInput.disabled=!selected;
        line.classList.toggle('excluded',!selected);
        $('[data-reorder-line-total]',line).textContent=euro(unitPrice*quantity);
        if(selected){
          count+=quantity;
          total+=unitPrice*quantity;
        }
      });
      $('#reorder-selected-count').textContent=count;
      $('#reorder-estimated-total').textContent=euro(total);
      const confirmButton=$('#confirm-reviewed-reorder');
      if(confirmButton)confirmButton.disabled=count===0;
    };

    $$('.reorder-line-check').forEach(input=>input.addEventListener('change',updateReview));
    $$('.reorder-line-qty').forEach(input=>input.addEventListener('input',()=>{
      const max=Number(input.max||999);
      input.value=Math.max(1,Math.min(max,Number(input.value||1)));
      updateReview();
    }));

    $('#confirm-reviewed-reorder')?.addEventListener('click',()=>{
      let added=0;
      $$('.reorder-review-line').forEach(line=>{
        const checkbox=$('.reorder-line-check',line);
        if(!checkbox?.checked||checkbox.disabled)return;
        const qty=Math.max(1,Number($('.reorder-line-qty',line)?.value||1));
        const productId=line.dataset.productId;
        const size=line.dataset.size;
        const color=line.dataset.color;
        const existing=cart.find(cartLine=>
          cartLine.productId===productId&&
          cartLine.size===size&&
          cartLine.color===color&&
          cartLine.b2b===isB2B
        );
        if(existing)existing.qty+=qty;
        else cart.push({
          lineId:crypto.randomUUID?.()||String(Date.now()+Math.random()),
          productId,
          qty,
          size,
          color,
          custom:'',
          petName:'',
          customExtra:0,
          b2b:isB2B
        });
        added+=qty;
      });
      if(!added)return;
      save();
      closeModal();
      toast(`${added} ${added===1?'articolo aggiunto':'articoli aggiunti'} al carrello`);
      go('/carrello');
    });

    updateReview();
  }

  function customerReorderPage(){
    const orders=customerOrdersForSession();
    const frequent=[...new Map(orders.flatMap(order=>customerOrderItems(order)).map(item=>[item.product.id,item.product])).values()].slice(0,6);
    return `${customerPageHeader('Acquisti B2B','Riordino rapido','Rivedi il contenuto di un ordine precedente, modifica le quantità e aggiungi solo i prodotti necessari.',`<a class="btn dark small" href="#/shop-b2b">Catalogo completo</a>`)}
      <section class="customer-panel"><div class="customer-panel-head"><div><span>Storico</span><h2>Rivedi e ripeti un ordine</h2></div></div>
        <div class="customer-reorder-order-grid">${orders.map(order=>{
          const items=customerOrderItems(order);
          const names=items.map(item=>`${item.qty}× ${item.product.name}`).slice(0,2);
          return `<article>
            <div class="customer-reorder-order-head"><div><strong>${order.id}</strong><span>${order.date} · ${order.items} articoli</span></div><b>${euro(order.total)}</b></div>
            <div class="customer-reorder-preview">${items.slice(0,3).map(item=>`<img src="${img(item.product)}" alt="${safeAttr(item.product.name)}" title="${safeAttr(item.product.name)}">`).join('')}<p>${names.join('<br>')}${items.length>2?`<small>+ altri ${items.length-2} prodotti</small>`:''}</p></div>
            <button data-reorder-order="${order.id}">${customerIcon('orders')} Rivedi contenuto e riordina</button>
          </article>`;
        }).join('')}</div>
      </section>
      <section class="customer-panel customer-suggestions"><div class="customer-panel-head"><div><span>Prodotti frequenti</span><h2>Aggiungi singolarmente</h2></div></div><div class="customer-product-grid">${frequent.map(product=>customerProductCard(product,true)).join('')}</div></section>`;
  }

  function customerInvoicesPage(){
    const invoices=customerInvoices();
    const paid=invoices.filter(invoice=>invoice.status==='Pagata');
    const open=invoices.filter(invoice=>invoice.status!=='Pagata');
    return `${customerPageHeader('Amministrazione','Fatture','Consulta stato, scadenza e documenti fiscali collegati ai tuoi ordini.')}
      <div class="customer-invoice-summary"><div><span>Fatture disponibili</span><strong>${invoices.length}</strong></div><div><span>Pagate</span><strong>${paid.length}</strong></div><div><span>Da saldare</span><strong>${open.length}</strong></div><div><span>Totale fatturato</span><strong>${euro(invoices.reduce((sum,invoice)=>sum+invoice.total,0))}</strong></div></div>
      <div class="customer-invoice-note">Le fatture sono generate con i dati aziendali e fiscali salvati nel gestionale.</div>
      <div class="customer-invoice-list">${invoices.map(invoice=>`<article>
        <span class="customer-document-icon">${customerIcon('invoice')}</span>
        <div><strong>${invoice.number}</strong><small>Ordine ${invoice.orderId} · Emessa ${invoice.date}</small></div>
        <span class="status ${invoice.status==='Pagata'?'ok':'warn'}">${invoice.status}</span>
        <div class="customer-invoice-values"><span>Scadenza ${invoice.dueDate}</span><small>${invoice.sentAt?`Inviata ${invoice.sentAt} via ${invoice.sentVia}`:'Disponibile nel portale'}</small></div>
        <b>${euro(invoice.total)}</b>
        <button data-download-invoice="${invoice.id}">${customerIcon('download')} Scarica fattura</button>
      </article>`).join('')}</div>`;
  }

  function customerDocumentsPage(){
    const documents=state.customerPortal.b2b.documents;
    return `${customerPageHeader('Area rivenditore','Documenti','Consulta conferme d’ordine, documenti di trasporto e condizioni commerciali.',`<button class="btn dark small" data-account-tab="invoices">${customerIcon('invoice')} Apri fatture</button>`)}
      <div class="customer-document-list">${documents.map(document=>`<article><span class="customer-document-icon">${customerIcon('documents')}</span><div><strong>${document.type}</strong><small>${document.number} · ${document.date}</small></div><span class="status ok">${document.status}</span>${document.amount?`<b>${euro(document.amount)}</b>`:'<b>—</b>'}<button data-download-document="${document.id}">${customerIcon('download')} Scarica PDF</button></article>`).join('')}</div>`;
  }

  function accountPage(){
    if(session.role==='visitor') return loginPage();
    if(session.role==='admin'||session.role==='superadmin') return adminPage();
    const role=customerRole();
    let content='';
    if(accountTab==='overview')content=customerOverview(role);
    if(accountTab==='orders')content=customerOrdersPage(role,'active');
    if(accountTab==='history')content=customerOrdersPage(role,'history');
    if(accountTab==='saved')content=customerSavedPage(role);
    if(accountTab==='addresses')content=customerAddressesPage(role);
    if(accountTab==='profile')content=customerProfilePage(role);
    if(accountTab==='support')content=customerSupportPage(role);
    if(role==='b2b'&&accountTab==='reorder')content=customerReorderPage();
    if(role==='b2b'&&accountTab==='invoices')content=customerInvoicesPage();
    if(role==='b2b'&&accountTab==='documents')content=customerDocumentsPage();
    if(!content)content=customerOverview(role);
    return customerPortalShell(content,role,accountTab);
  }

  function b2bShop(){
    if(session.role!=='b2b') return `<div class="page"><section class="page-hero"><div class="container"><h1>Area riservata.</h1><p>Accedi con il tuo profilo B2B per visualizzare prezzi e condizioni.</p><a class="btn dark" href="#/login">Vai al login</a></div></section></div>`;
    const customer=currentB2B();
    const valid=isDiscountValid(customer);
    let products=state.products.filter(product=>product.b2bEnabled);
    if(b2bShopFilters.search)products=products.filter(product=>`${product.name} ${product.category} ${product.material}`.toLowerCase().includes(b2bShopFilters.search.toLowerCase()));
    if(b2bShopFilters.category)products=products.filter(product=>product.category===b2bShopFilters.category);
    if(b2bShopFilters.sort==='price')products.sort((a,b)=>a.b2b-b.b2b);
    if(b2bShopFilters.sort==='stock')products.sort((a,b)=>(b.stock-b.reserved)-(a.stock-a.reserved));
    const discount=valid?customer.discount:0;
    const content=`${customerPageHeader('Catalogo riservato','Shop B2B',`Prezzi dedicati con sconto personale del ${discount}%.`,`<button class="btn light small" data-account-tab="saved">${customerIcon('saved')} Salvati</button><a class="btn dark small" href="#/carrello">Carrello ${cartCount()?`(${cartCount()})`:''}</a>`)}
      <section class="customer-commercial-strip"><div><span>Sconto personale</span><strong>${discount}%</strong></div><div><span>Ordine minimo</span><strong>${euro(customer.minOrder)}</strong></div><div><span>Validità condizioni</span><strong>${customer.end}</strong></div><div><span>Prodotti disponibili</span><strong>${products.length}</strong></div></section>
      <div class="b2b-catalog-toolbar"><label>${customerIcon('search')}<input id="b2b-product-search" type="search" value="${safeAttr(b2bShopFilters.search)}" placeholder="Cerca prodotto o materiale"></label><select id="b2b-product-category"><option value="">Tutte le categorie</option>${[...new Set(state.products.filter(product=>product.b2bEnabled).map(product=>product.category))].map(category=>`<option ${b2bShopFilters.category===category?'selected':''}>${category}</option>`).join('')}</select><select id="b2b-product-sort"><option value="name">Ordina per nome</option><option value="price" ${b2bShopFilters.sort==='price'?'selected':''}>Prezzo crescente</option><option value="stock" ${b2bShopFilters.sort==='stock'?'selected':''}>Disponibilità</option></select></div>
      ${products.length?`<div class="customer-product-grid">${products.map(product=>customerProductCard(product,true)).join('')}</div>`:`<div class="customer-empty"><h2>Nessun prodotto trovato</h2><p>Modifica i criteri di ricerca.</p></div>`}`;
    return customerPortalShell(content,'b2b','catalog');
  }

  function isDiscountValid(c){
    const parse=s=>{const [d,m,y]=s.split('/');return new Date(`${y}-${m}-${d}T00:00:00`)};
    const now=new Date('2026-08-03T12:00:00');return c.status==='Attivo'&&now>=parse(c.start)&&now<=parse(c.end);
  }

  function openCustomerOrder(order){
    const totals=customerOrderTotals(order);
    const progress=customerOrderProgress(order);
    const address=customerAddresses().find(item=>item.default)||customerAddresses()[0];
    const tracking=['Spedito','Consegnato','Completato'].includes(order.status)?`CNM${order.id.replace(/\D/g,'').slice(-8)}`:'Non ancora disponibile';
    showModal(`Ordine ${order.id}`,`<div class="customer-order-detail">
      <div class="customer-order-detail-head"><div><span>Effettuato il ${order.date}</span><h2>${order.status}</h2></div><strong>${euro(order.total)}</strong></div>
      ${progress.index<0?`<div class="customer-order-alert">${order.status}</div>`:`<div class="customer-order-timeline">${progress.steps.map((step,index)=>`<div class="${index<=progress.index?'done':''}"><i>${index<progress.index?'✓':index+1}</i><span>${step}</span></div>`).join('')}</div>`}
      <section class="customer-order-products"><h3>Prodotti</h3>${totals.items.map(item=>`<article><img src="${img(item.product)}" alt="${item.product.name}"><div><strong>${item.product.name}</strong><span>${item.size} · ${item.color}</span><small>Quantità ${item.qty}</small></div><b>${euro(item.unitPrice*item.qty)}</b></article>`).join('')}</section>
      <div class="customer-order-detail-grid"><section><h3>Spedizione</h3><p>${address?`<strong>${address.recipient}</strong><br>${address.address}<br>${address.zip} ${address.city} (${address.province})`:'Indirizzo non disponibile'}</p><small>Tracking: ${tracking}</small></section><section><h3>Pagamento</h3><p>${order.payment}</p><span class="status ${statusClass(order.status)}">${order.status}</span></section><section><h3>Riepilogo</h3><div><span>Prodotti</span><strong>${euro(totals.productsSubtotal)}</strong></div>${totals.discount?`<div><span>Sconto</span><strong>− ${euro(totals.discount)}</strong></div>`:''}<div><span>Spedizione</span><strong>${totals.shipping?euro(totals.shipping):'Gratuita'}</strong></div><div class="total"><span>Totale</span><strong>${euro(totals.total)}</strong></div></section></div>
      <div class="customer-order-detail-actions">${order.channel==='B2B'&&customerInvoices().some(invoice=>invoice.orderId===order.id)?`<button class="btn light" data-download-invoice="${customerInvoices().find(invoice=>invoice.orderId===order.id).id}">${customerIcon('invoice')} Scarica fattura</button>`:''}<button class="btn light" data-download-order="${order.id}">${customerIcon('download')} Scarica riepilogo</button><button class="btn dark" data-reorder-order="${order.id}">${customerIcon('reorder')} Ordina di nuovo</button></div>
    </div>`);
    bindCustomerPortal();
  }

  function adminIcon(name){
    const icons={
      dashboard:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg>',
      orders:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l2 4v14H4V7l2-4Z"></path><path d="M4 8h16M9 12h6"></path></svg>',
      payments:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 9h18M7 15h3"></path></svg>',
      finance:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20V7"></path><path d="M2 20h22"></path></svg>',
      costing:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM8 8h8M8 12h3M14 12h2M8 16h2M13 16h3"></path></svg>',
      expenses:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18H6zM9 7h6M9 11h6M9 15h3"></path><path d="m15 15 3 3M18 15l-3 3"></path></svg>',
      reserves:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16v13H4zM7 4h10v3H7z"></path><path d="M8 12h8M12 9v6"></path></svg>',
      cashflow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17 9 12l4 4 7-9"></path><path d="M15 7h5v5"></path></svg>',
      invoices:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"></path><path d="M9 8h6M9 12h6M9 16h3"></path></svg>',
      shipping:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z"></path><circle cx="7" cy="19" r="2"></circle><circle cx="18" cy="19" r="2"></circle></svg>',
      products:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"></path><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21"></path></svg>',
      inventory:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v16H4zM8 3h8v5H8z"></path><path d="M8 13h8M8 17h5"></path></svg>',
      collections:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1"></rect><rect x="13" y="4" width="7" height="7" rx="1"></rect><rect x="4" y="13" width="7" height="7" rx="1"></rect><rect x="13" y="13" width="7" height="7" rx="1"></rect></svg>',
      promos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12 12 20l-8-8V4h8l8 8Z"></path><circle cx="8" cy="8" r="1.4"></circle></svg>',
      customers:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"></circle><path d="M3 20c.5-4.2 2.5-6 6-6s5.5 1.8 6 6M16 7.5a3 3 0 0 1 0 5.5M16.5 15c2.6.4 4 2 4.5 5"></path></svg>',
      b2b:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V8l6-3v16M9 21V3l12 5v13M6 11h1M6 15h1M13 8h1M17 10h1M13 13h1M17 15h1"></path></svg>',
      requests:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5"></path><path d="m15.5 18 1.5 1.5 3-3"></path></svg>',
      content:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"></path></svg>',
      media:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m4 18 5-5 3 3 3-4 5 6"></path></svg>',
      activity:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
      settings:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"></path></svg>',
      search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path></svg>',
      menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>',
      bell:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"></path></svg>',
      external:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"></path><path d="M19 13v7H4V5h7"></path></svg>',
      logout:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H4v16h6"></path><path d="m14 8 4 4-4 4"></path><path d="M8 12h10"></path></svg>',
      close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>',
      chevron:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg>',
      trend:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 5-5 4 4 7-8"></path><path d="M15 7h5v5"></path></svg>',
      plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>',
      export:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"></path><path d="M5 13v7h14v-7"></path></svg>'
    };
    return icons[name]||icons.dashboard;
  }

  function safeAttr(value){
    return String(value??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function adminMeta(){
    const meta={
      dashboard:['Panoramica','Dashboard','Controlla vendite, attività e priorità operative.'],
      orders:['Vendite','Ordini','Gestisci lo stato degli ordini B2C e B2B.'],
      payments:['Vendite','Pagamenti','Verifica metodi, incassi e pagamenti in attesa.'],
      shipping:['Vendite','Spedizioni','Organizza preparazione, tracking e consegne.'],
      finance:['Finanza','Panoramica finanziaria','Analizza lordo, netto, costi, margini e disponibilità reale.'],
      costing:['Finanza','Costi e margini','Controlla il costo unitario e la redditività di ogni prodotto.'],
      expenses:['Finanza','Costi e uscite','Registra acquisti, servizi, costi ricorrenti e pagamenti.'],
      reserves:['Finanza','IVA e accantonamenti','Calcola e registra IVA, imposte, contributi e riserve.'],
      cashflow:['Finanza','Flusso di cassa','Monitora entrate, uscite e liquidità disponibile.'],
      invoices:['Finanza','Fatture','Crea, modifica, scarica, invia e monitora le fatture clienti.'],
      products:['Catalogo','Prodotti','Crea e aggiorna il catalogo pubblico e riservato.'],
      inventory:['Catalogo','Magazzino','Controlla quantità disponibili, riservate e soglie minime.'],
      collections:['Catalogo','Collezioni','Raggruppa i prodotti per linea e stagione.'],
      promos:['Catalogo','Codici promozionali','Gestisci promozioni, validità e ambiti di utilizzo.'],
      customers:['Clienti','Clienti B2C','Consulta anagrafiche, ordini e valore acquistato.'],
      b2b:['Clienti','Clienti B2B','Gestisci condizioni commerciali e sconti personali.'],
      requests:['Clienti','Richieste B2B','Valuta e aggiorna le richieste dei rivenditori.'],
      content:['Sito','Contenuti','Aggiorna homepage, testi principali e informazioni SEO.'],
      media:['Sito','Media','Carica e organizza immagini e contenuti visuali.'],
      activity:['Sistema','Log attività','Consulta le modifiche effettuate nel gestionale.'],
      settings:['Sistema','Impostazioni','Configura dati aziendali e strumenti di gestione.']
    };
    return meta[adminTab]||meta.dashboard;
  }

  function adminPageHeader(actions=''){
    const [group,title,description]=adminMeta();
    return `<div class="crm-page-header">
      <div><div class="crm-kicker">${group}</div><h1>${title}</h1><p>${description}</p></div>
      ${actions?`<div class="crm-page-actions">${actions}</div>`:''}
    </div>`;
  }

  function adminToolbar(placeholder='Cerca',extra=''){
    return `<div class="crm-toolbar">
      <label class="crm-table-search">${adminIcon('search')}<input data-table-filter type="search" placeholder="${placeholder}" aria-label="${placeholder}"></label>
      <div class="crm-toolbar-actions">${extra}</div>
    </div>`;
  }

  function adminEmpty(title,text){
    return `<div class="crm-empty"><div class="crm-empty-icon">${adminIcon('dashboard')}</div><h3>${title}</h3><p>${text}</p></div>`;
  }

  function adminPage(){
    const pendingOrders=state.orders.filter(o=>['Nuovo','Pagamento in attesa','Pagato','Confermato','In preparazione','Pronto'].includes(o.status)).length;
    const newRequests=state.b2bRequests.filter(r=>r.status==='Nuova').length;
    const lowStock=state.products.filter(p=>p.stock-p.reserved<=p.minStock).length;
    const tabs=[
      ['Panoramica',[['dashboard','Dashboard','']]],
      ['Vendite',[['orders','Ordini',pendingOrders],['payments','Pagamenti',''],['shipping','Spedizioni','']]],
      ['Finanza',[['finance','Panoramica',''],['invoices','Fatture',''],['costing','Costi e margini',''],['expenses','Costi e uscite',''],['reserves','Accantonamenti',''],['cashflow','Flusso di cassa','']]],
      ['Catalogo',[['products','Prodotti',state.products.length],['inventory','Magazzino',lowStock],['collections','Collezioni',''],['promos','Promozioni','']]],
      ['Clienti',[['customers','Clienti B2C',state.b2cCustomers.length],['b2b','Clienti B2B',state.b2bCustomers.length],['requests','Richieste B2B',newRequests]]],
      ['Sito e sistema',[['content','Contenuti',''],['media','Media',''],['activity','Log attività',''],['settings','Impostazioni','']]]
    ];
    const [,currentTitle]=adminMeta();
    return `<div class="crm-app">
      <aside class="crm-sidebar" id="crm-sidebar">
        <div class="crm-sidebar-brand">
          <img src="assets/images/brand/logo-mark.svg" alt="Calde Nanne di Milly">
          <button class="crm-sidebar-close" id="admin-sidebar-close" aria-label="Chiudi menu amministrativo">${adminIcon('close')}</button>
        </div>
        <nav class="crm-nav" aria-label="Navigazione CRM">
          ${tabs.map(([group,items])=>`<div class="crm-nav-group"><div class="crm-nav-label">${group}</div>${items.map(([id,label,count])=>`<button data-admin-tab="${id}" class="${adminTab===id?'active':''}" title="${label}"><span class="crm-nav-icon">${adminIcon(id)}</span><span class="crm-nav-text">${label}</span>${count!==''&&Number(count)>0?`<span class="crm-nav-count">${count}</span>`:''}</button>`).join('')}</div>`).join('')}
        </nav>
        <div class="crm-sidebar-user">
          <span class="crm-avatar">AM</span>
          <div class="crm-user-copy"><strong>${session.name||'Amministratore'}</strong><span>Amministratore</span></div>
          <button class="crm-logout" data-admin-logout aria-label="Esci dall’account amministrativo" title="Esci dall’account amministrativo">${adminIcon('logout')}</button>
        </div>
      </aside>

      <div class="crm-main">
        <header class="crm-topbar">
          <div class="crm-topbar-left">
            <button class="crm-mobile-menu" id="admin-menu-toggle" aria-label="Apri navigazione">${adminIcon('menu')}</button>
            <div class="crm-current"><span>CRM / ${adminMeta()[0]}</span><strong>${currentTitle}</strong></div>
          </div>
          <div class="crm-topbar-right">
            <div class="crm-global-search">
              ${adminIcon('search')}
              <input id="admin-global-search" type="search" placeholder="Cerca ordini, clienti, prodotti…" autocomplete="off">
              <div class="crm-search-results" id="admin-search-results"></div>
            </div>
            <button class="crm-top-icon" id="admin-notifications" aria-label="Apri attività">${adminIcon('bell')}<span>${Math.min(state.activity.length,9)}</span></button>
            <a class="crm-site-link" href="#/" title="Apri sito pubblico">${adminIcon('external')}<span>Sito pubblico</span></a>
            <button class="crm-admin-exit" data-admin-logout aria-label="Esci dall’account amministrativo" title="Esci dall’account amministrativo">${adminIcon('logout')}</button>
          </div>
        </header>
        <button class="crm-overlay" id="admin-overlay" aria-label="Chiudi navigazione"></button>
        <main class="admin-content">${adminContent()}</main>
      </div>
    </div>`;
  }

  function adminContent(){
    if(adminTab==='dashboard')return dashboard();
    if(adminTab==='orders')return adminOrders();
    if(adminTab==='payments')return paymentsPage();
    if(adminTab==='shipping')return shippingPage();
    if(adminTab==='finance')return financeOverviewPage();
    if(adminTab==='invoices')return adminInvoicesPage();
    if(adminTab==='costing')return financeCostingPage();
    if(adminTab==='expenses')return financeExpensesPage();
    if(adminTab==='reserves')return financeReservesPage();
    if(adminTab==='cashflow')return financeCashflowPage();
    if(adminTab==='products')return adminProducts();
    if(adminTab==='inventory')return inventory();
    if(adminTab==='customers')return customersTable();
    if(adminTab==='b2b')return b2bTable();
    if(adminTab==='requests')return requestsTable();
    if(adminTab==='promos')return promosTable();
    if(adminTab==='activity')return activityTable();
    if(adminTab==='settings')return settingsPage();
    if(adminTab==='media')return mediaPage();
    if(adminTab==='collections')return collectionsAdmin();
    if(adminTab==='content')return contentAdmin();
    return adminEmpty('Sezione non disponibile','Seleziona una voce dalla navigazione laterale.');
  }

  function dashboard(){
    const validOrders=state.orders.filter(o=>!['Rimborsato','Annullato'].includes(o.status));
    const revenue=validOrders.reduce((s,o)=>s+o.total,0);
    const avg=validOrders.length?revenue/validOrders.length:0;
    const toPrepare=state.orders.filter(o=>['Pagato','Confermato','In preparazione'].includes(o.status)).length;
    const low=state.products.filter(p=>p.stock-p.reserved<=p.minStock);
    const statusGroups=[
      ['Da confermare',state.orders.filter(o=>['Nuovo','Pagamento in attesa'].includes(o.status)).length],
      ['Da preparare',toPrepare],
      ['Pronti o spediti',state.orders.filter(o=>['Pronto','Spedito'].includes(o.status)).length],
      ['Completati',state.orders.filter(o=>['Consegnato','Completato'].includes(o.status)).length]
    ];
    const maxStatus=Math.max(...statusGroups.map(x=>x[1]),1);
    const chartSets={
      month:{
        labels:['1–7','8–14','15–21','22–30'],
        values:[286.40,418.90,352.15,484.90]
      },
      last8:{
        labels:['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago'],
        values:[340,410,520,475,620,760,590,860]
      },
      year:{
        labels:['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'],
        values:[340,410,520,475,620,760,590,860,715,805,930,1020]
      }
    };
    const chart=chartSets[dashboardPeriod]||chartSets.year;
    const chartTotal=chart.values.reduce((sum,value)=>sum+value,0);
    const chartMax=Math.max(...chart.values,1);
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta</button><button class="btn dark small" data-admin-go="products">${adminIcon('plus')} Nuovo prodotto</button>`)}
      <div class="crm-welcome">
        <div><span>Oggi, 3 agosto 2026</span><h2>Buonasera, ${session.name||'Amministratore'}.</h2><p>Hai ${toPrepare} ordini da gestire, ${low.length} prodotti sotto soglia e ${state.b2bRequests.filter(r=>r.status==='Nuova').length} nuove richieste rivenditore.</p></div>
        <div class="crm-welcome-actions"><button data-admin-go="orders">Gestisci ordini</button><button data-admin-go="requests">Valuta richieste B2B</button></div>
      </div>
      <div class="crm-kpi-grid">
        <article class="crm-kpi"><div class="crm-kpi-top"><span class="crm-kpi-icon">${adminIcon('trend')}</span><span class="crm-trend up">+12,4%</span></div><span>Fatturato</span><strong>${euro(revenue)}</strong><small>Ordini confermati e completati</small></article>
        <article class="crm-kpi"><div class="crm-kpi-top"><span class="crm-kpi-icon">${adminIcon('orders')}</span><span class="crm-trend">${state.orders.length}</span></div><span>Ordini totali</span><strong>${state.orders.length}</strong><small>${toPrepare} richiedono attenzione</small></article>
        <article class="crm-kpi"><div class="crm-kpi-top"><span class="crm-kpi-icon">${adminIcon('customers')}</span><span class="crm-trend">${state.b2bCustomers.length} B2B</span></div><span>Clienti</span><strong>${state.b2cCustomers.length+state.b2bCustomers.length}</strong><small>B2C e rivenditori attivi</small></article>
        <article class="crm-kpi"><div class="crm-kpi-top"><span class="crm-kpi-icon">${adminIcon('payments')}</span><span class="crm-trend up">+4,8%</span></div><span>Valore medio</span><strong>${euro(avg)}</strong><small>Media per ordine valido</small></article>
      </div>
      <div class="crm-dashboard-main">
        <section class="crm-panel crm-sales-panel">
          <div class="crm-panel-head"><div><span>Vendite</span><h3>Andamento vendite</h3></div><select id="crm-chart-period" aria-label="Periodo"><option value="month" ${dashboardPeriod==='month'?'selected':''}>Ultimi 30 giorni</option><option value="last8" ${dashboardPeriod==='last8'?'selected':''}>Ultimi 8 mesi</option><option value="year" ${dashboardPeriod==='year'?'selected':''}>Anno corrente</option></select></div>
          <div class="crm-sales-summary"><strong>${euro(chartTotal)}</strong><span>Totale periodo selezionato</span></div>
          <div class="crm-sales-chart">${chart.values.map((value,i)=>`<div class="crm-chart-column"><div class="crm-chart-value">${euro(value)}</div><div class="crm-chart-bar" style="height:${Math.max(8,value/chartMax*100)}%"></div><span>${chart.labels[i]}</span></div>`).join('')}</div>
        </section>
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Flusso ordini</span><h3>Stato operativo</h3></div><button data-admin-go="orders">Vedi tutti</button></div>
          <div class="crm-status-list">${statusGroups.map(([label,value])=>`<div class="crm-status-item"><div><span>${label}</span><strong>${value}</strong></div><div class="crm-progress"><i style="width:${Math.max(8,value/maxStatus*100)}%"></i></div></div>`).join('')}</div>
          <div class="crm-channel-split"><div><span>B2C</span><strong>${state.orders.filter(o=>o.channel==='B2C').length}</strong></div><div><span>B2B</span><strong>${state.orders.filter(o=>o.channel==='B2B').length}</strong></div></div>
        </section>
      </div>
      <div class="crm-dashboard-lists">
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Ultimi movimenti</span><h3>Ordini recenti</h3></div><button data-admin-go="orders">${adminIcon('chevron')}</button></div>
          <div class="crm-compact-list">${state.orders.slice(0,5).map(o=>`<button data-order-view="${o.id}" class="crm-list-row"><span class="crm-list-avatar">${o.channel}</span><span class="crm-list-main"><strong>${o.customer}</strong><small>${o.id} · ${o.date}</small></span><span class="status ${statusClass(o.status)}">${o.status}</span><b>${euro(o.total)}</b></button>`).join('')}</div>
        </section>
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Magazzino</span><h3>Disponibilità bassa</h3></div><button data-admin-go="inventory">${adminIcon('chevron')}</button></div>
          <div class="crm-compact-list">${low.slice(0,5).map(p=>`<button data-admin-go="inventory" class="crm-list-row"><img src="${img(p)}" alt=""><span class="crm-list-main"><strong>${p.name}</strong><small>Soglia minima ${p.minStock}</small></span><span class="crm-stock-value ${p.stock-p.reserved<=0?'empty-stock':''}">${p.stock-p.reserved}</span></button>`).join('')||adminEmpty('Nessuna criticità','Tutti i prodotti sono sopra la soglia minima.')}</div>
        </section>
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Rivenditori</span><h3>Richieste B2B</h3></div><button data-admin-go="requests">${adminIcon('chevron')}</button></div>
          <div class="crm-compact-list">${state.b2bRequests.slice(0,5).map(r=>`<button data-admin-go="requests" class="crm-list-row"><span class="crm-list-avatar company">${r.company.slice(0,2).toUpperCase()}</span><span class="crm-list-main"><strong>${r.company}</strong><small>${r.contact} · ${r.city}</small></span><span class="status ${statusClass(r.status)}">${r.status}</span></button>`).join('')}</div>
        </section>
      </div>`;
  }

  function financeExpenseBasis(expense){
    return state.finance.regime==='ordinary'?Number(expense.net||0):Number(expense.gross||0);
  }

  function financePaidExpenses(){
    return state.finance.expenses.filter(expense=>expense.status==='Pagato');
  }

  function financeSnapshot(){
    const validOrders=state.orders.filter(order=>!['Annullato','Rimborsato'].includes(order.status));
    const collectedStatuses=['Pagato','Confermato','In preparazione','Pronto','Spedito','Consegnato','Completato'];
    const collectedOrders=validOrders.filter(order=>collectedStatuses.includes(order.status));
    const pendingOrders=validOrders.filter(order=>!collectedStatuses.includes(order.status));
    const grossSales=validOrders.reduce((sum,order)=>sum+Number(order.total||0),0);
    const collectedGross=collectedOrders.reduce((sum,order)=>sum+Number(order.total||0),0);
    const receivables=pendingOrders.reduce((sum,order)=>sum+Number(order.total||0),0);
    const refunds=state.orders.filter(order=>order.status==='Rimborsato').reduce((sum,order)=>sum+Number(order.total||0),0);
    const vatRate=Number(state.finance.vatRate||0);
    const ordinary=state.finance.regime==='ordinary';
    const outputVat=ordinary?collectedGross*vatRate/(100+vatRate):0;
    const salesVat=ordinary?grossSales*vatRate/(100+vatRate):0;
    const netSales=ordinary?grossSales-salesVat:grossSales;
    const netCollected=ordinary?collectedGross-outputVat:collectedGross;
    const paidExpenses=financePaidExpenses();
    const inputVat=ordinary?paidExpenses.reduce((sum,expense)=>sum+Number(expense.vat||0),0):0;
    const vatDue=Math.max(0,outputVat-inputVat);
    const vatCredit=Math.max(0,inputVat-outputVat);

    const directCategories=['Materiali','Imballaggi','Spedizioni','Commissioni'];
    const categoryTotals={};
    paidExpenses.forEach(expense=>{
      categoryTotals[expense.category]=(categoryTotals[expense.category]||0)+financeExpenseBasis(expense);
    });

    const totalItems=validOrders.reduce((sum,order)=>sum+Number(order.items||0),0);
    const averageLabor=state.products.length?state.products.reduce((sum,product)=>sum+Number(product.costing?.labor||0),0)/state.products.length:0;
    const estimatedLabor=totalItems*averageLabor;
    const materialCosts=categoryTotals.Materiali||0;
    const packagingCosts=categoryTotals.Imballaggi||0;
    const shippingCosts=categoryTotals.Spedizioni||0;
    const recordedFees=categoryTotals.Commissioni||0;
    const calculatedFees=collectedGross*Number(state.finance.paymentFeeRate||0)/100;
    const paymentFees=Math.max(recordedFees,calculatedFees);
    const directCosts=materialCosts+packagingCosts+shippingCosts+paymentFees+estimatedLabor;
    const operatingExpenses=paidExpenses.filter(expense=>!directCategories.includes(expense.category)).reduce((sum,expense)=>sum+financeExpenseBasis(expense),0);
    const grossMargin=netSales-directCosts;
    const operatingProfit=grossMargin-operatingExpenses;

    const monthsElapsed=8;
    const fixedSocial=Number(state.finance.annualFixedContributions||0)*(monthsElapsed/12);
    let socialReserve=0;
    let taxReserve=0;
    let taxableBase=0;
    if(state.finance.regime==='forfettario'){
      taxableBase=Math.max(0,grossSales*Number(state.finance.profitabilityCoefficient||0)/100);
      socialReserve=Math.max(0,fixedSocial+taxableBase*Number(state.finance.socialContributionRate||0)/100);
      const substituteBase=Math.max(0,taxableBase-socialReserve);
      taxReserve=substituteBase*Number(state.finance.substituteTaxRate||0)/100;
    }else{
      taxableBase=Math.max(0,operatingProfit);
      socialReserve=Math.max(0,fixedSocial+taxableBase*Number(state.finance.socialContributionRate||0)/100);
      const taxBaseAfterSocial=Math.max(0,taxableBase-socialReserve);
      taxReserve=taxBaseAfterSocial*Number(state.finance.incomeTaxReserveRate||0)/100;
    }
    const contingencyReserve=Math.max(0,netCollected*Number(state.finance.contingencyRate||0)/100);
    const totalRequiredReserves=vatDue+socialReserve+taxReserve+contingencyReserve;
    const paidExpenseCash=paidExpenses.reduce((sum,expense)=>sum+Number(expense.gross||0),0);
    const cashAfterCosts=collectedGross-paidExpenseCash-estimatedLabor;
    const netAvailable=cashAfterCosts-totalRequiredReserves;
    const reserveBalance=Object.values(state.finance.reserveBalances||{}).reduce((sum,value)=>sum+Number(value||0),0);
    const missingReserve=Math.max(0,totalRequiredReserves-reserveBalance);
    const productAverageCost=state.products.length?state.products.reduce((sum,product)=>{
      const costing=product.costing||{};
      return sum+Number(costing.material||0)+Number(costing.labor||0)+Number(costing.packaging||0)+Number(costing.overhead||0);
    },0)/state.products.length:0;

    return {
      validOrders,collectedOrders,pendingOrders,grossSales,collectedGross,receivables,refunds,
      outputVat,inputVat,vatDue,vatCredit,netSales,netCollected,totalItems,
      materialCosts,packagingCosts,shippingCosts,paymentFees,estimatedLabor,directCosts,
      operatingExpenses,grossMargin,operatingProfit,taxableBase,socialReserve,taxReserve,
      contingencyReserve,totalRequiredReserves,paidExpenseCash,cashAfterCosts,netAvailable,
      reserveBalance,missingReserve,productAverageCost
    };
  }

  function financePercent(value,total){
    if(!total)return '0,0%';
    return `${(value/total*100).toFixed(1).replace('.',',')}%`;
  }

  function financeRegimeLabel(){
    return state.finance.regime==='forfettario'?'Regime forfettario':'Regime ordinario';
  }

  function adminInvoicesPage(){
    const invoices=customerInvoices();
    const paid=invoices.filter(invoice=>invoice.status==='Pagata');
    const open=invoices.filter(invoice=>invoice.status==='Da saldare');
    const overdue=invoices.filter(invoice=>invoice.status==='Scaduta');
    const sent=invoices.filter(invoice=>invoice.sentAt);
    return `${adminPageHeader(`<button class="btn light small" data-invoice-export>${adminIcon('export')} Esporta elenco</button><button class="btn dark small" data-create-invoice>${adminIcon('plus')} Nuova fattura</button>`)}
      <div class="crm-summary-strip"><div><span>Fatture</span><strong>${invoices.length}</strong></div><div><span>Da saldare</span><strong>${open.length}</strong></div><div><span>Scadute</span><strong>${overdue.length}</strong></div><div><span>Inviate</span><strong>${sent.length}</strong></div></div>
      ${adminToolbar('Cerca numero, cliente o ordine',`<select id="invoice-status-filter"><option value="">Tutti gli stati</option><option>Da saldare</option><option>Pagata</option><option>Scaduta</option><option>Bozza</option></select>`)}
      <div class="table-card crm-table-card admin-invoice-table"><div class="table-scroll"><table><thead><tr><th>Fattura</th><th>Cliente</th><th>Emissione</th><th>Scadenza</th><th>Stato</th><th>Invio</th><th>Totale</th><th></th></tr></thead><tbody>${invoices.map(invoice=>`<tr data-search-row="${safeAttr(`${invoice.number} ${invoice.customer} ${invoice.orderId} ${invoice.status}`.toLowerCase())}" data-invoice-status="${invoice.status}">
        ${td('Fattura',`<div><strong>${invoice.number}</strong><small class="crm-cell-sub">Ordine ${invoice.orderId}</small></div>`)}
        ${td('Cliente',invoice.customer)}
        ${td('Emissione',invoice.date)}
        ${td('Scadenza',invoice.dueDate)}
        ${td('Stato',`<span class="status ${invoice.status==='Pagata'?'ok':invoice.status==='Scaduta'?'danger':'warn'}">${invoice.status}</span>`)}
        ${td('Invio',invoice.sentAt?`<div><strong>${invoice.sentVia}</strong><small class="crm-cell-sub">${invoice.sentAt}</small></div>`:'<span class="muted">Non inviata</span>')}
        ${td('Totale',`<strong>${euro(invoice.total)}</strong>`)}
        ${td('Azioni',`<div class="invoice-row-actions"><button data-invoice-view="${invoice.id}">Apri</button><button data-invoice-download="${invoice.id}">${adminIcon('download')||'↓'}</button><button data-invoice-send="${invoice.id}">Invia</button></div>`)}
      </tr>`).join('')}</tbody></table></div></div>`;
  }

  function openInvoiceEditor(invoice){
    showModal(`Fattura ${invoice.number}`,`<form id="invoice-admin-form" class="invoice-admin-form">
      <div class="invoice-admin-preview">
        <div><span>Documento</span><strong>${invoice.number}</strong><small>Ordine ${invoice.orderId}</small></div>
        <div><span>Cliente</span><strong>${invoice.customer}</strong><small>${invoice.customerEmail}</small></div>
        <div><span>Totale</span><strong>${euro(invoice.total)}</strong><small>IVA ${euro(invoice.vat)}</small></div>
      </div>
      <div class="form-grid"><label>Numero fattura<input required name="number" value="${safeAttr(invoice.number)}"></label><label>Data emissione<input required name="date" value="${safeAttr(invoice.date)}"></label><label>Scadenza<input required name="dueDate" value="${safeAttr(invoice.dueDate)}"></label><label>Stato<select name="status"><option ${invoice.status==='Bozza'?'selected':''}>Bozza</option><option ${invoice.status==='Da saldare'?'selected':''}>Da saldare</option><option ${invoice.status==='Pagata'?'selected':''}>Pagata</option><option ${invoice.status==='Scaduta'?'selected':''}>Scaduta</option></select></label><label>Pagamento<input name="payment" value="${safeAttr(invoice.payment)}"></label><label class="full">Note<textarea name="notes">${safeAttr(invoice.notes)}</textarea></label></div>
      <div class="invoice-editor-actions"><button class="btn light" type="button" data-invoice-modal-download="${invoice.id}">Scarica PDF</button><button class="btn light" type="button" data-invoice-modal-send="${invoice.id}">Invia</button><button class="btn dark" type="submit">Salva fattura</button></div>
    </form>`);
    $('#invoice-admin-form').onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      saveInvoiceMeta(invoice,{
        number:data.get('number'),
        date:data.get('date'),
        dueDate:data.get('dueDate'),
        status:data.get('status'),
        payment:data.get('payment'),
        notes:data.get('notes'),
        paidAt:data.get('status')==='Pagata'?(invoice.paidAt||new Date().toLocaleDateString('it-IT')):''
      });
      log(`Aggiornata fattura ${data.get('number')}`);
      closeModal();render();toast('Fattura salvata');
    };
    $('[data-invoice-modal-download]')?.addEventListener('click',()=>downloadInvoice(customerInvoices().find(item=>item.id===invoice.id)||invoice));
    $('[data-invoice-modal-send]')?.addEventListener('click',()=>openInvoiceSend(invoice));
  }

  function openInvoiceSend(invoice){
    showModal(`Invia ${invoice.number}`,`<div class="invoice-send-dialog">
      <div class="invoice-send-recipient"><span>Destinatario</span><strong>${invoice.customer}</strong><small>${invoice.customerEmail} · ${invoice.customerPhone||'telefono non disponibile'}</small></div>
      <p>Il browser non può allegare automaticamente un file a una normale email. Con Email e WhatsApp il PDF viene scaricato e viene aperto un messaggio già compilato. Su smartphone puoi usare “Condividi PDF” per inviare direttamente il file.</p>
      <div class="invoice-send-options"><button data-send-invoice-share="${invoice.id}"><strong>Condividi PDF</strong><span>Menu di condivisione del dispositivo</span></button><button data-send-invoice-email="${invoice.id}"><strong>Email</strong><span>Scarica PDF e apre una bozza</span></button><button data-send-invoice-whatsapp="${invoice.id}"><strong>WhatsApp</strong><span>Scarica PDF e apre la chat</span></button></div>
    </div>`);
    $('[data-send-invoice-share]')?.addEventListener('click',async()=>{
      const shared=await shareInvoicePdf(invoice);
      if(shared){closeModal();render();toast('Fattura condivisa')}
      else toast('Condivisione non disponibile: PDF scaricato');
    });
    $('[data-send-invoice-email]')?.addEventListener('click',()=>sendInvoiceByEmail(invoice));
    $('[data-send-invoice-whatsapp]')?.addEventListener('click',()=>sendInvoiceByWhatsApp(invoice));
  }

  function financeOverviewPage(){
    const f=financeSnapshot();
    const marginClass=f.operatingProfit>=0?'positive':'negative';
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta dati</button><button class="btn dark small" data-admin-go="reserves">Configura fiscalità</button>`)}
      <div class="finance-method-note"><div><strong>${financeRegimeLabel()}</strong><span>Calcoli gestionali basati sulle impostazioni correnti.</span></div><p>IVA, contributi e imposte sono stime di accantonamento. I valori definitivi devono essere verificati con il commercialista.</p></div>

      <div class="finance-kpi-grid">
        <article><span>Vendite lorde</span><strong>${euro(f.grossSales)}</strong><small>Ordini validi, IVA inclusa quando prevista</small></article>
        <article><span>Incassato lordo</span><strong>${euro(f.collectedGross)}</strong><small>${euro(f.receivables)} ancora da incassare</small></article>
        <article><span>Ricavi netti</span><strong>${euro(f.netSales)}</strong><small>${state.finance.regime==='ordinary'?'Al netto dell’IVA':'Ricavi considerati senza scorporo IVA'}</small></article>
        <article><span>Margine lordo</span><strong>${euro(f.grossMargin)}</strong><small>${financePercent(f.grossMargin,f.netSales)} dei ricavi netti</small></article>
        <article><span>Utile operativo</span><strong class="${marginClass}">${euro(f.operatingProfit)}</strong><small>Dopo costi diretti e spese operative</small></article>
        <article class="finance-net-card"><span>Netto disponibile</span><strong class="${f.netAvailable>=0?'positive':'negative'}">${euro(f.netAvailable)}</strong><small>Dopo costi pagati e accantonamenti stimati</small></article>
      </div>

      <div class="finance-overview-grid">
        <section class="crm-panel finance-waterfall-panel">
          <div class="crm-panel-head"><div><span>Conto economico gestionale</span><h3>Dal lordo al netto</h3></div></div>
          <div class="finance-waterfall">
            ${[
              ['Vendite lorde',f.grossSales,'income'],
              ['IVA sulle vendite',-((state.finance.regime==='ordinary')?f.grossSales-f.netSales:0),'tax'],
              ['Costi diretti',-f.directCosts,'cost'],
              ['Spese operative',-f.operatingExpenses,'cost'],
              ['Utile operativo',f.operatingProfit,f.operatingProfit>=0?'profit':'loss'],
              ['Accantonamenti',-f.totalRequiredReserves,'reserve'],
              ['Netto disponibile',f.netAvailable,f.netAvailable>=0?'net':'loss']
            ].map(([label,value,type])=>`<div class="finance-waterfall-row ${type}"><span>${label}</span><div><i style="width:${Math.min(100,Math.max(4,Math.abs(value)/Math.max(f.grossSales,1)*100))}%"></i></div><strong>${value<0?'− ':''}${euro(Math.abs(value))}</strong></div>`).join('')}
          </div>
        </section>

        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Accantonamenti richiesti</span><h3>Somme da separare</h3></div><button data-admin-go="reserves">Gestisci</button></div>
          <div class="finance-reserve-list">
            <div><span>IVA da versare</span><strong>${euro(f.vatDue)}</strong><small>${f.vatCredit>0?`Credito IVA ${euro(f.vatCredit)}`:`IVA acquisti detraibile ${euro(f.inputVat)}`}</small></div>
            <div><span>Contributi previdenziali</span><strong>${euro(f.socialReserve)}</strong><small>Stima con aliquota e quota fissa configurate</small></div>
            <div><span>Imposte</span><strong>${euro(f.taxReserve)}</strong><small>${state.finance.regime==='forfettario'?'Imposta sostitutiva stimata':'Accantonamento imposte sul reddito'}</small></div>
            <div><span>Fondo sicurezza</span><strong>${euro(f.contingencyReserve)}</strong><small>${state.finance.contingencyRate}% degli incassi netti</small></div>
          </div>
          <div class="finance-reserve-footer"><span>Totale richiesto</span><strong>${euro(f.totalRequiredReserves)}</strong></div>
        </section>
      </div>

      <div class="finance-bottom-grid">
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Struttura dei costi</span><h3>Dove viene assorbito il ricavo</h3></div><button data-admin-go="costing">Dettaglio prodotti</button></div>
          <div class="finance-cost-breakdown">
            ${[
              ['Materiali',f.materialCosts],
              ['Lavorazione',f.estimatedLabor],
              ['Imballaggi',f.packagingCosts],
              ['Spedizioni',f.shippingCosts],
              ['Commissioni',f.paymentFees],
              ['Spese operative',f.operatingExpenses]
            ].map(([label,value])=>`<div><span>${label}</span><strong>${euro(value)}</strong><i><b style="width:${Math.min(100,value/Math.max(f.directCosts+f.operatingExpenses,1)*100)}%"></b></i></div>`).join('')}
          </div>
        </section>
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Liquidità</span><h3>Copertura degli accantonamenti</h3></div><button data-admin-go="cashflow">Flusso di cassa</button></div>
          <div class="finance-coverage">
            <div class="finance-ring" style="--coverage:${Math.min(100,f.reserveBalance/Math.max(f.totalRequiredReserves,1)*100)}"><span>${Math.min(100,f.reserveBalance/Math.max(f.totalRequiredReserves,1)*100).toFixed(0)}%</span></div>
            <div><span>Già accantonato</span><strong>${euro(f.reserveBalance)}</strong><span>Ancora da separare</span><strong class="${f.missingReserve>0?'negative':'positive'}">${euro(f.missingReserve)}</strong></div>
          </div>
        </section>
      </div>`;
  }

  function financeCostingPage(){
    const vatRate=Number(state.finance.vatRate||0);
    const ordinary=state.finance.regime==='ordinary';
    const rows=state.products.map(product=>{
      const netPrice=ordinary?Number(product.price)/(1+vatRate/100):Number(product.price);
      const costs=product.costing||{};
      const total=Number(costs.material||0)+Number(costs.labor||0)+Number(costs.packaging||0)+Number(costs.overhead||0);
      const margin=netPrice-total;
      const marginPercent=netPrice?margin/netPrice*100:0;
      return {product,netPrice,total,margin,marginPercent,costs};
    });
    const avgMargin=rows.length?rows.reduce((sum,row)=>sum+row.marginPercent,0)/rows.length:0;
    const lowMargin=rows.filter(row=>row.marginPercent<30).length;
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta</button>`)}
      <div class="crm-summary-strip"><div><span>Margine medio</span><strong>${avgMargin.toFixed(1).replace('.',',')}%</strong></div><div><span>Prodotti sotto 30%</span><strong>${lowMargin}</strong></div><div><span>Costo unitario medio</span><strong>${euro(rows.reduce((sum,row)=>sum+row.total,0)/Math.max(rows.length,1))}</strong></div><div><span>Prodotti analizzati</span><strong>${rows.length}</strong></div></div>
      ${adminToolbar('Cerca prodotto o categoria',`<select id="finance-margin-filter"><option value="">Tutti i margini</option><option value="low">Sotto 30%</option><option value="medium">30–50%</option><option value="high">Oltre 50%</option></select>`)}
      <div class="table-card crm-table-card finance-cost-table"><div class="table-scroll"><table><thead><tr><th>Prodotto</th><th>Prezzo lordo</th><th>Prezzo netto</th><th>Materiali</th><th>Lavorazione</th><th>Imballo</th><th>Costi indiretti</th><th>Costo totale</th><th>Margine</th><th></th></tr></thead><tbody>${rows.map(row=>{
        const band=row.marginPercent<30?'low':row.marginPercent<=50?'medium':'high';
        return `<tr data-search-row="${safeAttr(`${row.product.name} ${row.product.category}`.toLowerCase())}" data-margin-band="${band}">${td('Prodotto',`<div class="crm-product-cell"><img src="${img(row.product)}" alt=""><div><strong>${row.product.name}</strong><small>${row.product.category}</small></div></div>`)}${td('Prezzo lordo',euro(row.product.price))}${td('Prezzo netto',euro(row.netPrice))}${td('Materiali',euro(row.costs.material))}${td('Lavorazione',euro(row.costs.labor))}${td('Imballo',euro(row.costs.packaging))}${td('Indiretti',euro(row.costs.overhead))}${td('Costo totale',`<strong>${euro(row.total)}</strong>`)}${td('Margine',`<div class="finance-margin-cell ${band}"><strong>${euro(row.margin)}</strong><span>${row.marginPercent.toFixed(1).replace('.',',')}%</span></div>`)}${td('Azioni',`<button class="crm-row-action" data-edit-costing="${row.product.id}">Modifica ${adminIcon('chevron')}</button>`)}</tr>`;
      }).join('')}</tbody></table></div></div>`;
  }

  function financeExpensesPage(){
    const paid=state.finance.expenses.filter(expense=>expense.status==='Pagato');
    const pending=state.finance.expenses.filter(expense=>expense.status!=='Pagato');
    const grossPaid=paid.reduce((sum,expense)=>sum+Number(expense.gross||0),0);
    const deductibleVat=state.finance.regime==='ordinary'?paid.reduce((sum,expense)=>sum+Number(expense.vat||0),0):0;
    return `${adminPageHeader(`<button class="btn dark small" data-add-expense>${adminIcon('plus')} Registra costo</button>`)}
      <div class="crm-summary-strip"><div><span>Costi pagati</span><strong>${euro(grossPaid)}</strong></div><div><span>Imponibile costi</span><strong>${euro(paid.reduce((sum,expense)=>sum+Number(expense.net||0),0))}</strong></div><div><span>IVA sugli acquisti</span><strong>${euro(deductibleVat)}</strong></div><div><span>Da pagare</span><strong>${euro(pending.reduce((sum,expense)=>sum+Number(expense.gross||0),0))}</strong></div></div>
      ${adminToolbar('Cerca fornitore, descrizione o categoria',`<select id="finance-expense-category"><option value="">Tutte le categorie</option>${[...new Set(state.finance.expenses.map(expense=>expense.category))].map(category=>`<option>${category}</option>`).join('')}</select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Data</th><th>Fornitore</th><th>Descrizione</th><th>Categoria</th><th>Imponibile</th><th>IVA</th><th>Totale</th><th>Stato</th><th></th></tr></thead><tbody>${state.finance.expenses.map(expense=>`<tr data-search-row="${safeAttr(`${expense.date} ${expense.supplier} ${expense.description} ${expense.category} ${expense.status}`.toLowerCase())}" data-expense-category="${safeAttr(expense.category)}">${td('Data',expense.date)}${td('Fornitore',`<strong>${expense.supplier}</strong>`)}${td('Descrizione',expense.description)}${td('Categoria',`<span class="finance-category">${expense.category}</span>`)}${td('Imponibile',euro(expense.net))}${td('IVA',euro(expense.vat))}${td('Totale',`<strong>${euro(expense.gross)}</strong>`)}${td('Stato',`<span class="status ${expense.status==='Pagato'?'ok':'warn'}">${expense.status}</span>`)}${td('Azioni',`<div class="crm-row-menu"><button data-edit-expense="${expense.id}">Modifica</button><button class="danger-text" data-delete-expense="${expense.id}">Elimina</button></div>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function financeReservesPage(){
    const f=financeSnapshot();
    const balances=state.finance.reserveBalances||{};
    const reserveRows=[
      ['vat','IVA',f.vatDue,Number(balances.vat||0)],
      ['social','Contributi',f.socialReserve,Number(balances.social||0)],
      ['tax','Imposte',f.taxReserve,Number(balances.tax||0)],
      ['contingency','Fondo sicurezza',f.contingencyReserve,Number(balances.contingency||0)]
    ];
    return `${adminPageHeader(`<button class="btn dark small" data-register-reserve>${adminIcon('plus')} Registra accantonamento</button>`)}
      <div class="finance-method-note"><div><strong>Configurazione fiscale</strong><span>${financeRegimeLabel()}</span></div><p>Le percentuali servono a pianificare la liquidità. Non sostituiscono conteggi fiscali e previdenziali ufficiali.</p></div>
      <div class="finance-reserves-layout">
        <section class="admin-form">
          <div class="crm-form-head"><div><span>Parametri di calcolo</span><h3>Regime e aliquote</h3></div><button class="btn dark small" data-save-finance>Salva parametri</button></div>
          <div class="form-grid">
            <label>Regime fiscale<select data-finance-setting="regime"><option value="ordinary" ${state.finance.regime==='ordinary'?'selected':''}>Ordinario</option><option value="forfettario" ${state.finance.regime==='forfettario'?'selected':''}>Forfettario</option></select></label>
            <label>Aliquota IVA %<input type="number" step=".1" min="0" data-finance-setting="vatRate" value="${state.finance.vatRate}" ${state.finance.regime==='forfettario'?'disabled':''}></label>
            <label>Accantonamento imposte %<input type="number" step=".1" min="0" data-finance-setting="incomeTaxReserveRate" value="${state.finance.incomeTaxReserveRate}" ${state.finance.regime==='forfettario'?'disabled':''}></label>
            <label>Imposta sostitutiva %<input type="number" step=".1" min="0" data-finance-setting="substituteTaxRate" value="${state.finance.substituteTaxRate}" ${state.finance.regime!=='forfettario'?'disabled':''}></label>
            <label>Coefficiente redditività %<input type="number" step=".1" min="0" max="100" data-finance-setting="profitabilityCoefficient" value="${state.finance.profitabilityCoefficient}" ${state.finance.regime!=='forfettario'?'disabled':''}></label>
            <label>Contributi variabili %<input type="number" step=".1" min="0" data-finance-setting="socialContributionRate" value="${state.finance.socialContributionRate}"></label>
            <label>Contributi fissi annui €<input type="number" step=".01" min="0" data-finance-setting="annualFixedContributions" value="${state.finance.annualFixedContributions}"></label>
            <label>Fondo sicurezza %<input type="number" step=".1" min="0" data-finance-setting="contingencyRate" value="${state.finance.contingencyRate}"></label>
            <label>Commissioni pagamenti %<input type="number" step=".1" min="0" data-finance-setting="paymentFeeRate" value="${state.finance.paymentFeeRate}"></label>
            <label>Costo medio spedizione €<input type="number" step=".01" min="0" data-finance-setting="shippingCostPerOrder" value="${state.finance.shippingCostPerOrder}"></label>
          </div>
          <div class="crm-field-note">Aliquota IVA ordinaria preimpostata al 22%. Contributi variabili preimpostati al 24%. Coefficiente di redditività e contributi fissi devono essere confermati in base all’inquadramento effettivo.</div>
        </section>
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Situazione fondi</span><h3>Copertura accantonamenti</h3></div></div>
          <div class="finance-reserve-cards">${reserveRows.map(([key,label,required,balance])=>{
            const coverage=Math.min(100,balance/Math.max(required,1)*100);
            return `<article><div><span>${label}</span><strong>${euro(required)}</strong></div><div class="finance-reserve-progress"><i style="width:${coverage}%"></i></div><footer><span>Accantonato ${euro(balance)}</span><b class="${balance>=required?'positive':'negative'}">${balance>=required?'Coperto':`Mancano ${euro(required-balance)}`}</b></footer></article>`;
          }).join('')}</div>
          <div class="finance-reserve-total"><span>Totale da accantonare</span><strong>${euro(f.totalRequiredReserves)}</strong><span>Totale già separato</span><strong>${euro(f.reserveBalance)}</strong></div>
        </section>
      </div>
      <section class="crm-panel finance-transfer-history">
        <div class="crm-panel-head"><div><span>Movimenti fondi</span><h3>Storico accantonamenti</h3></div></div>
        ${state.finance.reserveTransfers.length?`<div class="table-scroll"><table><thead><tr><th>Data</th><th>Fondo</th><th>Importo</th><th>Nota</th></tr></thead><tbody>${state.finance.reserveTransfers.map(transfer=>`<tr>${td('Data',transfer.date)}${td('Fondo',transfer.fund)}${td('Importo',`<strong>${euro(transfer.amount)}</strong>`)}${td('Nota',transfer.note||'—')}</tr>`).join('')}</tbody></table></div>`:adminEmpty('Nessun accantonamento registrato','Registra il primo trasferimento verso un fondo dedicato.')}
      </section>`;
  }

  function financeCashflowPage(){
    const f=financeSnapshot();
    const months=['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'];
    const inflows=Array(12).fill(0);
    const outflows=Array(12).fill(0);
    f.collectedOrders.forEach(order=>{
      const parts=order.date.split('/');
      const month=Math.max(0,Math.min(11,Number(parts[1])-1));
      inflows[month]+=Number(order.total||0);
    });
    financePaidExpenses().forEach(expense=>{
      const parts=expense.date.split('/');
      const month=Math.max(0,Math.min(11,Number(parts[1])-1));
      outflows[month]+=Number(expense.gross||0);
    });
    const activeMonths=months.map((_,index)=>index).filter(index=>inflows[index]>0||outflows[index]>0);
    const firstActive=activeMonths.length?Math.min(...activeMonths):0;
    const lastActive=activeMonths.length?Math.max(...activeMonths):7;
    const chartStart=Math.max(0,firstActive-2);
    const chartEnd=Math.min(11,Math.max(lastActive,chartStart+3));
    const visibleMonths=months.map((month,index)=>({month,index})).slice(chartStart,chartEnd+1);
    const maxValue=Math.max(...visibleMonths.flatMap(item=>[inflows[item.index],outflows[item.index]]),1);
    const operatingCash=Number(state.finance.openingCashBalance||0)+f.collectedGross-f.paidExpenseCash-f.estimatedLabor;
    const availableAfterReserves=operatingCash-f.totalRequiredReserves;
    return `${adminPageHeader(`<button class="btn dark small" data-edit-opening-balance>Modifica saldo iniziale</button>`)}
      <div class="finance-cash-kpis">
        <article><span>Saldo iniziale</span><strong>${euro(state.finance.openingCashBalance)}</strong></article>
        <article><span>Entrate incassate</span><strong class="positive">${euro(f.collectedGross)}</strong></article>
        <article><span>Uscite pagate</span><strong class="negative">${euro(f.paidExpenseCash+f.estimatedLabor)}</strong></article>
        <article><span>Liquidità operativa</span><strong>${euro(operatingCash)}</strong></article>
        <article class="finance-net-card"><span>Disponibile dopo riserve</span><strong class="${availableAfterReserves>=0?'positive':'negative'}">${euro(availableAfterReserves)}</strong></article>
      </div>
      <section class="crm-panel finance-cash-chart-panel">
        <div class="crm-panel-head"><div><span>Anno corrente</span><h3>Entrate e uscite mensili</h3></div><div class="finance-chart-legend"><span><i class="in"></i>Entrate</span><span><i class="out"></i>Uscite</span></div></div>
        <div class="finance-cash-chart">${visibleMonths.map(({month,index})=>`<div class="finance-cash-month"><div class="finance-cash-bars"><i class="in" style="height:${Math.max(inflows[index]?8:0,inflows[index]/maxValue*100)}%"></i><i class="out" style="height:${Math.max(outflows[index]?8:0,outflows[index]/maxValue*100)}%"></i></div><span>${month}</span><small>${euro(inflows[index]-outflows[index])}</small></div>`).join('')}</div>
      </section>
      <div class="finance-bottom-grid">
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Incassi</span><h3>Crediti da ricevere</h3></div><button data-admin-go="payments">Apri pagamenti</button></div>
          <div class="finance-reserve-list">${f.pendingOrders.map(order=>`<div><span>${order.id} · ${order.customer}</span><strong>${euro(order.total)}</strong><small>${order.status}</small></div>`).join('')||'<p class="muted">Nessun credito aperto.</p>'}</div>
          <div class="finance-reserve-footer"><span>Totale da incassare</span><strong>${euro(f.receivables)}</strong></div>
        </section>
        <section class="crm-panel">
          <div class="crm-panel-head"><div><span>Proiezione</span><h3>Impegni di liquidità</h3></div><button data-admin-go="reserves">Accantonamenti</button></div>
          <div class="finance-reserve-list">
            <div><span>IVA</span><strong>${euro(f.vatDue)}</strong></div>
            <div><span>Contributi</span><strong>${euro(f.socialReserve)}</strong></div>
            <div><span>Imposte</span><strong>${euro(f.taxReserve)}</strong></div>
            <div><span>Fondo sicurezza</span><strong>${euro(f.contingencyReserve)}</strong></div>
          </div>
        </section>
      </div>`;
  }

  function adminOrders(){
    const statuses=['Nuovo','Pagamento in attesa','Pagato','Confermato','In preparazione','Pronto','Spedito','Consegnato','Completato','Annullato','Rimborsato'];
    const pending=state.orders.filter(o=>['Nuovo','Pagamento in attesa'].includes(o.status)).length;
    const working=state.orders.filter(o=>['Pagato','Confermato','In preparazione','Pronto'].includes(o.status)).length;
    const completed=state.orders.filter(o=>['Spedito','Consegnato','Completato'].includes(o.status)).length;
    return `${adminPageHeader(`<button class="btn light small" data-print>Stampa</button><button class="btn dark small" data-admin-new-order>${adminIcon('plus')} Nuovo ordine</button>`)}
      <div class="crm-summary-strip"><div><span>Totali</span><strong>${state.orders.length}</strong></div><div><span>Da confermare</span><strong>${pending}</strong></div><div><span>In lavorazione</span><strong>${working}</strong></div><div><span>Completati</span><strong>${completed}</strong></div></div>
      ${adminToolbar('Cerca per ordine o cliente',`<select id="admin-order-channel"><option value="">Tutti i canali</option><option>B2C</option><option>B2B</option></select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Ordine</th><th>Data</th><th>Cliente</th><th>Canale</th><th>Articoli</th><th>Stato</th><th>Totale</th><th></th></tr></thead><tbody>${state.orders.map(o=>`<tr data-search-row="${safeAttr(`${o.id} ${o.customer} ${o.channel} ${o.status}`.toLowerCase())}" data-channel="${o.channel}">${td('Ordine',`<strong>${o.id}</strong><small class="crm-cell-sub">${o.payment}</small>`)}${td('Data',o.date)}${td('Cliente',o.customer)}${td('Canale',`<span class="crm-channel ${o.channel.toLowerCase()}">${o.channel}</span>`)}${td('Articoli',o.items)}${td('Stato',`<select class="crm-status-select" data-order-status="${o.id}">${statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select>`)}${td('Totale',`<strong>${euro(o.total)}</strong>`)}${td('Azioni',`<button class="crm-row-action" data-order-view="${o.id}">Apri ${adminIcon('chevron')}</button>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function paymentsPage(){
    const paidStatuses=['Pagato','Confermato','In preparazione','Pronto','Spedito','Consegnato','Completato'];
    const paid=state.orders.filter(o=>paidStatuses.includes(o.status)).reduce((s,o)=>s+o.total,0);
    const waiting=state.orders.filter(o=>['Nuovo','Pagamento in attesa'].includes(o.status)).reduce((s,o)=>s+o.total,0);
    const refunded=state.orders.filter(o=>o.status==='Rimborsato').reduce((s,o)=>s+o.total,0);
    const methods=[...new Set(state.orders.map(o=>o.payment))];
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta</button>`)}
      <div class="crm-finance-grid"><article><span>Incassato</span><strong>${euro(paid)}</strong><small>${state.orders.filter(o=>paidStatuses.includes(o.status)).length} pagamenti</small></article><article><span>In attesa</span><strong>${euro(waiting)}</strong><small>${state.orders.filter(o=>['Nuovo','Pagamento in attesa'].includes(o.status)).length} ordini</small></article><article><span>Rimborsato</span><strong>${euro(refunded)}</strong><small>${state.orders.filter(o=>o.status==='Rimborsato').length} operazioni</small></article></div>
      ${adminToolbar('Cerca pagamento',`<select id="admin-payment-method"><option value="">Tutti i metodi</option>${methods.map(m=>`<option>${m}</option>`).join('')}</select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Ordine</th><th>Cliente</th><th>Metodo</th><th>Data</th><th>Esito</th><th>Importo</th></tr></thead><tbody>${state.orders.map(o=>{const result=o.status==='Rimborsato'?'Rimborsato':paidStatuses.includes(o.status)?'Incassato':'In attesa';return `<tr data-search-row="${safeAttr(`${o.id} ${o.customer} ${o.payment} ${result}`.toLowerCase())}" data-payment="${safeAttr(o.payment)}">${td('Ordine',`<strong>${o.id}</strong>`)}${td('Cliente',o.customer)}${td('Metodo',o.payment)}${td('Data',o.date)}${td('Esito',`<span class="status ${result==='Incassato'?'ok':result==='Rimborsato'?'danger':'warn'}">${result}</span>`)}${td('Importo',`<strong>${euro(o.total)}</strong>`)}</tr>`}).join('')}</tbody></table></div></div>`;
  }

  function shippingPage(){
    const shippable=state.orders.filter(o=>!['Annullato','Rimborsato'].includes(o.status));
    const prepare=shippable.filter(o=>['Pagato','Confermato','In preparazione'].includes(o.status));
    const ready=shippable.filter(o=>o.status==='Pronto');
    const sent=shippable.filter(o=>['Spedito','Consegnato'].includes(o.status));
    return `${adminPageHeader(`<button class="btn dark small" data-admin-go="orders">Apri ordini</button>`)}
      <div class="crm-summary-strip"><div><span>Da preparare</span><strong>${prepare.length}</strong></div><div><span>Pronti</span><strong>${ready.length}</strong></div><div><span>In viaggio</span><strong>${sent.filter(o=>o.status==='Spedito').length}</strong></div><div><span>Consegnati</span><strong>${sent.filter(o=>o.status==='Consegnato').length}</strong></div></div>
      ${adminToolbar('Cerca spedizione',`<select id="admin-shipping-status"><option value="">Tutti gli stati</option><option>Da preparare</option><option>Pronto</option><option>Spedito</option><option>Consegnato</option></select>`)}
      <div class="crm-shipping-board">${[
        ['Da preparare',prepare],
        ['Pronto',ready],
        ['Spedito',shippable.filter(o=>o.status==='Spedito')],
        ['Consegnato',shippable.filter(o=>o.status==='Consegnato')]
      ].map(([label,list])=>`<section class="crm-shipping-column" data-shipping-column="${label}"><div class="crm-shipping-head"><span>${label}</span><b>${list.length}</b></div><div class="crm-shipping-list">${list.map(o=>`<button data-order-view="${o.id}" data-search-row="${safeAttr(`${o.id} ${o.customer} ${label}`.toLowerCase())}" class="crm-shipping-card"><div><strong>${o.id}</strong><span>${o.date}</span></div><h4>${o.customer}</h4><p>${o.items} articoli · ${o.channel}</p><footer><span>${o.payment}</span><b>${euro(o.total)}</b></footer></button>`).join('')||'<div class="crm-shipping-empty">Nessun ordine</div>'}</div></section>`).join('')}</div>`;
  }

  function adminProducts(){
    const activeB2B=state.products.filter(p=>p.b2bEnabled).length;
    const low=state.products.filter(p=>p.stock-p.reserved<=p.minStock).length;
    return `${adminPageHeader(`<button class="btn dark small" id="new-product">${adminIcon('plus')} Nuovo prodotto</button>`)}
      <div class="crm-summary-strip"><div><span>Prodotti</span><strong>${state.products.length}</strong></div><div><span>Attivi B2B</span><strong>${activeB2B}</strong></div><div><span>In evidenza</span><strong>${state.products.filter(p=>p.featured).length}</strong></div><div><span>Sotto soglia</span><strong>${low}</strong></div></div>
      ${adminToolbar('Cerca prodotto o materiale',`<select id="admin-product-category"><option value="">Tutte le categorie</option>${[...new Set(state.products.map(p=>p.category))].map(c=>`<option>${c}</option>`).join('')}</select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Prodotto</th><th>Categoria</th><th>Prezzo</th><th>B2B</th><th>Disponibile</th><th>Visibilità</th><th></th></tr></thead><tbody>${state.products.map(p=>`<tr data-search-row="${safeAttr(`${p.name} ${p.category} ${p.material}`.toLowerCase())}" data-category="${safeAttr(p.category)}">${td('Prodotto',`<div class="crm-product-cell"><img src="${img(p)}" alt=""><div><strong>${p.name}</strong><small>${p.material}</small></div></div>`)}${td('Categoria',p.category)}${td('Prezzo',`<strong>${euro(p.price)}</strong>`)}${td('B2B',p.b2bEnabled?`<span class="status ok">Attivo</span>`:`<span class="status">No</span>`)}${td('Disponibile',`<span class="crm-quantity ${p.stock-p.reserved<=p.minStock?'low':''}">${p.stock-p.reserved}</span>`)}${td('Visibilità',`<span class="status ok">Pubblicato</span>`)}${td('Azioni',`<div class="crm-row-menu"><button data-product-edit="${p.id}">Modifica</button><button data-product-duplicate="${p.id}">Duplica</button><button class="danger-text" data-product-delete="${p.id}">Elimina</button></div>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function inventory(){
    const total=state.products.reduce((s,p)=>s+p.stock,0);
    const reserved=state.products.reduce((s,p)=>s+p.reserved,0);
    const sellable=state.products.reduce((s,p)=>s+Math.max(0,p.stock-p.reserved),0);
    const low=state.products.filter(p=>p.stock-p.reserved<=p.minStock).length;
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta</button>`)}
      <div class="crm-summary-strip"><div><span>Quantità totale</span><strong>${total}</strong></div><div><span>Riservata</span><strong>${reserved}</strong></div><div><span>Vendibile</span><strong>${sellable}</strong></div><div><span>Sotto soglia</span><strong>${low}</strong></div></div>
      ${adminToolbar('Cerca prodotto',`<select id="admin-stock-filter"><option value="">Tutte le disponibilità</option><option value="low">Sotto soglia</option><option value="available">Disponibili</option></select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Prodotto</th><th>Quantità</th><th>Riservata</th><th>Vendibile</th><th>Soglia minima</th><th>Stato</th></tr></thead><tbody>${state.products.map(p=>`<tr data-search-row="${safeAttr(`${p.name} ${p.category}`.toLowerCase())}" data-stock-state="${p.stock-p.reserved<=p.minStock?'low':'available'}">${td('Prodotto',`<div class="crm-product-cell"><img src="${img(p)}" alt=""><div><strong>${p.name}</strong><small>${p.category}</small></div></div>`)}${td('Quantità',`<input class="crm-stock-input" type="number" min="0" value="${p.stock}" data-stock="${p.id}">`)}${td('Riservata',p.reserved)}${td('Vendibile',`<strong>${p.stock-p.reserved}</strong>`)}${td('Soglia',p.minStock)}${td('Stato',`<span class="status ${p.stock-p.reserved<=p.minStock?'warn':'ok'}">${p.stock-p.reserved<=0?'Esaurito':p.stock-p.reserved<=p.minStock?'Da riordinare':'Disponibile'}</span>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function customersTable(){
    const totalSpent=state.b2cCustomers.reduce((s,c)=>s+c.spent,0);
    return `${adminPageHeader(`<button class="btn dark small" data-new-customer>${adminIcon('plus')} Nuovo cliente</button>`)}
      <div class="crm-summary-strip"><div><span>Clienti totali</span><strong>${state.b2cCustomers.length}</strong></div><div><span>Clienti attivi</span><strong>${state.b2cCustomers.filter(c=>c.status==='Attivo').length}</strong></div><div><span>Ordini effettuati</span><strong>${state.b2cCustomers.reduce((s,c)=>s+c.orders,0)}</strong></div><div><span>Valore acquistato</span><strong>${euro(totalSpent)}</strong></div></div>
      ${adminToolbar('Cerca nome, email o telefono')}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Cliente</th><th>Contatti</th><th>Stato</th><th>Registrato</th><th>Ordini</th><th>Valore</th><th></th></tr></thead><tbody>${state.b2cCustomers.map(c=>`<tr data-search-row="${safeAttr(`${c.name} ${c.email} ${c.phone} ${c.status}`.toLowerCase())}">${td('Cliente',`<div class="crm-customer-cell"><span>${c.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><strong>${c.name}</strong></div>`)}${td('Contatti',`<div>${c.email}<small class="crm-cell-sub">${c.phone}</small></div>`)}${td('Stato',`<span class="status ${statusClass(c.status)}">${c.status}</span>`)}${td('Registrato',c.registered)}${td('Ordini',c.orders)}${td('Valore',`<strong>${euro(c.spent)}</strong>`)}${td('Azioni',`<button class="crm-row-action" data-customer-view="${c.id}">Apri ${adminIcon('chevron')}</button>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function b2bTable(){
    const active=state.b2bCustomers.filter(c=>c.status==='Attivo').length;
    const avgDiscount=state.b2bCustomers.length?state.b2bCustomers.reduce((s,c)=>s+c.discount,0)/state.b2bCustomers.length:0;
    return `${adminPageHeader(`<button class="btn dark small" data-admin-go="requests">${adminIcon('plus')} Nuovo rivenditore</button>`)}
      <div class="crm-summary-strip"><div><span>Rivenditori</span><strong>${state.b2bCustomers.length}</strong></div><div><span>Attivi</span><strong>${active}</strong></div><div><span>Sconto medio</span><strong>${avgDiscount.toFixed(1)}%</strong></div><div><span>Ordine minimo medio</span><strong>${euro(state.b2bCustomers.reduce((s,c)=>s+c.minOrder,0)/Math.max(1,state.b2bCustomers.length))}</strong></div></div>
      ${adminToolbar('Cerca azienda, referente o partita IVA',`<select id="admin-b2b-status"><option value="">Tutti gli stati</option><option>Attivo</option><option>Sospeso</option></select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Azienda</th><th>Referente</th><th>Stato</th><th>Sconto</th><th>Validità</th><th>Minimo</th><th></th></tr></thead><tbody>${state.b2bCustomers.map(c=>`<tr data-search-row="${safeAttr(`${c.company} ${c.contact} ${c.vat} ${c.status}`.toLowerCase())}" data-b2b-status="${c.status}">${td('Azienda',`<div class="crm-company-cell"><span>${c.company.slice(0,2).toUpperCase()}</span><div><strong>${c.company}</strong><small>${c.vat}</small></div></div>`)}${td('Referente',c.contact)}${td('Stato',`<span class="status ${statusClass(c.status)}">${c.status}</span>`)}${td('Sconto',`<strong>${c.discount}%</strong>`)}${td('Validità',`<div>${c.start}<small class="crm-cell-sub">fino al ${c.end}</small></div>`)}${td('Minimo',euro(c.minOrder))}${td('Azioni',`<button class="crm-row-action" data-b2b-edit="${c.id}">Condizioni ${adminIcon('chevron')}</button>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function requestsTable(){
    const counts=status=>state.b2bRequests.filter(r=>r.status===status).length;
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta</button>`)}
      <div class="crm-summary-strip"><div><span>Nuove</span><strong>${counts('Nuova')}</strong></div><div><span>In valutazione</span><strong>${counts('In valutazione')}</strong></div><div><span>Approvate</span><strong>${counts('Approvata')}</strong></div><div><span>Dati mancanti</span><strong>${counts('Dati mancanti')}</strong></div></div>
      ${adminToolbar('Cerca azienda, referente o città',`<select id="admin-request-filter"><option value="">Tutti gli stati</option>${['Nuova','In valutazione','Approvata','Rifiutata','Dati mancanti'].map(s=>`<option>${s}</option>`).join('')}</select>`)}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Richiesta</th><th>Azienda</th><th>Referente</th><th>Località</th><th>Attività</th><th>Stato</th></tr></thead><tbody>${state.b2bRequests.map(r=>`<tr data-search-row="${safeAttr(`${r.id} ${r.company} ${r.contact} ${r.city} ${r.type} ${r.status}`.toLowerCase())}" data-request-state="${r.status}">${td('Richiesta',`<strong>${r.id}</strong><small class="crm-cell-sub">${r.date}</small>`)}${td('Azienda',`<strong>${r.company}</strong>`)}${td('Referente',r.contact)}${td('Località',r.city)}${td('Attività',r.type)}${td('Stato',`<select class="crm-status-select" data-request-status="${r.id}">${['Nuova','In valutazione','Approvata','Rifiutata','Dati mancanti'].map(s=>`<option ${r.status===s?'selected':''}>${s}</option>`).join('')}</select>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function promosTable(){
    return `${adminPageHeader(`<button class="btn dark small" data-new-promo>${adminIcon('plus')} Nuovo codice</button>`)}
      <div class="crm-summary-strip"><div><span>Codici</span><strong>${state.promos.length}</strong></div><div><span>Attivi</span><strong>${state.promos.filter(p=>p.status==='Attivo').length}</strong></div><div><span>Programmati</span><strong>${state.promos.filter(p=>p.status==='Programmato').length}</strong></div><div><span>Ambiti</span><strong>${new Set(state.promos.map(p=>p.scope)).size}</strong></div></div>
      ${adminToolbar('Cerca codice o ambito')}
      <div class="table-card crm-table-card"><div class="table-scroll"><table><thead><tr><th>Codice</th><th>Sconto</th><th>Ambito</th><th>Stato</th><th>Scadenza</th><th></th></tr></thead><tbody>${state.promos.map((p,index)=>`<tr data-search-row="${safeAttr(`${p.code} ${p.scope} ${p.status}`.toLowerCase())}">${td('Codice',`<span class="crm-promo-code">${p.code}</span>`)}${td('Sconto',`<strong>${p.discount}</strong>`)}${td('Ambito',p.scope)}${td('Stato',`<span class="status ${statusClass(p.status)}">${p.status}</span>`)}${td('Scadenza',p.expiry)}${td('Azioni',`<button class="crm-row-action" data-promo-edit="${index}">Modifica ${adminIcon('chevron')}</button>`)}</tr>`).join('')}</tbody></table></div></div>`;
  }

  function activityTable(){
    return `${adminPageHeader(`<button class="btn light small" data-export>${adminIcon('export')} Esporta</button>`)}
      ${adminToolbar('Cerca utente o attività')}
      <div class="crm-activity-timeline">${state.activity.map((a,i)=>`<article data-search-row="${safeAttr(`${a.date} ${a.user} ${a.action}`.toLowerCase())}"><span class="crm-timeline-dot"></span><div><strong>${a.action}</strong><p>${a.user}</p></div><time>${a.date}</time></article>`).join('')}</div>`;
  }

  function collectionsAdmin(){
    return `${adminPageHeader(`<button class="btn dark small" data-new-collection>${adminIcon('plus')} Nuova collezione</button>`)}
      <div class="crm-collection-grid">${state.collections.map((c,i)=>{const products=state.products.filter(p=>p.collection===c.name);const cover=products[0];return `<article class="crm-collection-card"><div class="crm-collection-cover">${cover?`<img src="${img(cover)}" alt="">`:''}<span>${String(i+1).padStart(2,'0')}</span></div><div><h3>${c.name}</h3><p>${c.description}</p><footer><span>${products.length} prodotti</span><button data-collection-edit="${i}">Modifica ${adminIcon('chevron')}</button></footer></div></article>`}).join('')}</div>`;
  }

  function mediaPage(){
    return `${adminPageHeader(`<label class="btn dark small crm-upload-button">${adminIcon('plus')} Carica immagini<input type="file" id="media-upload" accept="image/*" multiple hidden></label>`)}
      <div class="crm-media-stats"><div><strong>${state.products.length+3}</strong><span>File disponibili</span></div><div><strong>SVG / PNG</strong><span>Formati utilizzati</span></div><div><strong>Catalogo</strong><span>Raccolta principale</span></div></div>
      <div class="crm-media-grid" id="media-preview">${state.products.slice(0,12).map(p=>`<figure><img src="${img(p)}" alt="${p.name}"><figcaption><strong>${p.name}</strong><span>Immagine prodotto</span></figcaption></figure>`).join('')}</div>`;
  }

  function contentAdmin(){
    const cms=state.cms;
    const panels={
      homepage:`<section class="admin-form"><div class="crm-form-head"><div><span>Sezione principale</span><h3>Hero della homepage</h3></div><span class="status ok">Pubblicata</span></div><div class="form-grid"><label class="full">Titolo<input data-content-field="heroTitle" value="${safeAttr(cms.heroTitle)}"></label><label class="full">Descrizione<textarea data-content-field="heroDescription">${safeAttr(cms.heroDescription)}</textarea></label><label>Pulsante principale<input data-content-field="heroPrimaryLabel" value="${safeAttr(cms.heroPrimaryLabel)}"></label><label>Collegamento<input data-content-field="heroPrimaryLink" value="${safeAttr(cms.heroPrimaryLink)}"></label></div></section>`,
      seo:`<section class="admin-form"><div class="crm-form-head"><div><span>Indicizzazione</span><h3>SEO generale</h3></div></div><div class="form-grid"><label class="full">Meta title<input data-content-field="seoTitle" value="${safeAttr(cms.seoTitle)}"></label><label class="full">Meta description<textarea data-content-field="seoDescription">${safeAttr(cms.seoDescription)}</textarea></label><label>Nome attività<input value="Calde Nanne di Milly" disabled></label><label>URL canonico<input data-content-field="canonicalUrl" value="${safeAttr(cms.canonicalUrl)}"></label></div><div class="crm-field-note">Titolo consigliato: massimo 60 caratteri. Meta description: circa 150–160 caratteri.</div></section>`,
      contacts:`<section class="admin-form"><div class="crm-form-head"><div><span>Pagina pubblica</span><h3>Contatti</h3></div></div><div class="form-grid"><label class="full">Titolo pagina<input data-content-field="contactTitle" value="${safeAttr(cms.contactTitle)}"></label><label class="full">Testo introduttivo<textarea data-content-field="contactDescription">${safeAttr(cms.contactDescription)}</textarea></label><label>WhatsApp<input value="${safeAttr(D.brand.whatsapp)}" disabled></label><label>Instagram<input value="${safeAttr(D.brand.instagram)}" disabled></label></div></section>`,
      footer:`<section class="admin-form"><div class="crm-form-head"><div><span>Piè di pagina</span><h3>Footer del sito</h3></div><span class="status ok">Visibile</span></div><div class="form-grid"><label class="full">Descrizione del brand<textarea data-content-field="footerDescription">${safeAttr(cms.footerDescription)}</textarea></label><label>Copyright<input value="© 2026 Calde Nanne di Milly" disabled></label><label>Versione<input value="v1.2.14" disabled></label></div></section>`,
      info:`<div class="crm-content-panels"><section class="admin-form"><div class="crm-form-head"><div><span>Informazioni legali</span><h3>Privacy</h3></div></div><label>Testo introduttivo<textarea data-content-field="privacyIntro">${safeAttr(cms.privacyIntro)}</textarea></label></section><section class="admin-form"><div class="crm-form-head"><div><span>Assistenza</span><h3>Spedizioni e resi</h3></div></div><label>Testo introduttivo<textarea data-content-field="shippingIntro">${safeAttr(cms.shippingIntro)}</textarea></label></section></div>`
    };
    const nav=[
      ['homepage','Homepage'],
      ['seo','SEO'],
      ['contacts','Contatti'],
      ['footer','Footer'],
      ['info','Pagine informative']
    ];
    return `${adminPageHeader(`<button class="btn dark small" data-save-content>Salva modifiche</button>`)}
      <div class="crm-content-layout">
        <nav class="crm-content-nav">${nav.map(([id,label])=>`<button data-content-tab="${id}" class="${contentTab===id?'active':''}">${label}</button>`).join('')}</nav>
        <div class="crm-content-panels">${panels[contentTab]||panels.homepage}</div>
      </div>`;
  }

  function settingsPage(){
    const s=state.settings;
    const panels={
      general:`<div class="crm-settings-panels"><section class="admin-form"><div class="crm-form-head"><div><span>Profilo attività</span><h3>Dati aziendali</h3></div></div><div class="form-grid"><label>Nome attività<input data-setting-field="businessName" value="${safeAttr(s.businessName)}"></label><label>Email<input data-setting-field="email" value="${safeAttr(s.email)}"></label><label class="full">Indirizzo<input data-setting-field="address" value="${safeAttr(s.address)}"></label><label>Partita IVA<input data-setting-field="vat" value="${safeAttr(s.vat)}"></label><label>WhatsApp<input data-setting-field="whatsapp" value="${safeAttr(s.whatsapp)}"></label></div></section><section class="admin-form"><div class="crm-form-head"><div><span>Gestione dati</span><h3>Ripristino e pulizia</h3></div></div><p>Ripristina le informazioni iniziali oppure elimina tutti i dati presenti nell’area gestionale.</p><div class="actions"><button class="btn" id="reset-data">Ripristina dati</button><button class="btn danger" id="delete-data">Elimina tutti i dati</button></div></section></div>`,
      sales:`<div class="crm-settings-panels"><section class="admin-form"><div class="crm-form-head"><div><span>Ordini e prezzi</span><h3>Impostazioni di vendita</h3></div></div><div class="form-grid"><label>Valuta<select data-setting-field="currency"><option value="EUR" ${s.currency==='EUR'?'selected':''}>Euro — EUR</option><option value="CHF" ${s.currency==='CHF'?'selected':''}>Franco svizzero — CHF</option></select></label><label>Prefisso ordini<input data-setting-field="orderPrefix" value="${safeAttr(s.orderPrefix)}"></label><label>Spedizione gratuita da €<input type="number" step=".01" data-setting-field="freeShipping" value="${s.freeShipping}"></label><label>Ordine minimo B2B €<input type="number" step=".01" data-setting-field="minimumB2B" value="${s.minimumB2B}"></label></div></section><section class="admin-form"><div class="crm-form-head"><div><span>Comunicazioni</span><h3>Notifiche commerciali</h3></div></div><label class="crm-switch-row"><span><strong>Email al cliente</strong><small>Invia aggiornamenti sullo stato dell’ordine.</small></span><input type="checkbox" data-setting-field="customerEmails" ${s.customerEmails?'checked':''}></label><label class="crm-switch-row"><span><strong>Avvisi disponibilità bassa</strong><small>Segnala i prodotti sotto la soglia minima.</small></span><input type="checkbox" data-setting-field="lowStockAlerts" ${s.lowStockAlerts?'checked':''}></label></section></div>`,
      shipping:`<div class="crm-settings-panels"><section class="admin-form"><div class="crm-form-head"><div><span>Consegne</span><h3>Spedizioni</h3></div></div><div class="form-grid"><label>Costo standard €<input type="number" step=".01" data-setting-field="standardShipping" value="${s.standardShipping}"></label><label>Corriere predefinito<input data-setting-field="carrier" value="${safeAttr(s.carrier)}"></label><label class="full">Tempi di preparazione<input data-setting-field="preparationTime" value="${safeAttr(s.preparationTime)}"></label></div><label class="crm-switch-row"><span><strong>Codice tracking</strong><small>Consenti l’inserimento del tracking negli ordini spediti.</small></span><input type="checkbox" data-setting-field="trackingEnabled" ${s.trackingEnabled?'checked':''}></label></section><section class="admin-form"><div class="crm-form-head"><div><span>Riepilogo</span><h3>Condizioni attuali</h3></div></div><div class="crm-settings-summary"><div><span>Spedizione standard</span><strong>${euro(s.standardShipping)}</strong></div><div><span>Gratuita da</span><strong>${euro(s.freeShipping)}</strong></div><div><span>Preparazione</span><strong>${s.preparationTime}</strong></div></div></section></div>`,
      users:`<div class="crm-settings-panels"><section class="admin-form"><div class="crm-form-head"><div><span>Accessi gestionali</span><h3>Utenti</h3></div><button class="btn dark small" data-add-admin>${adminIcon('plus')} Nuovo utente</button></div><div class="crm-users-list">${state.adminUsers.map(user=>`<article><span class="crm-avatar">${user.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><div><strong>${user.name}</strong><small>${user.email}</small></div><span class="status ${user.status==='Attivo'?'ok':'warn'}">${user.status}</span><select data-user-role="${user.id}"><option ${user.role==='Amministratore'?'selected':''}>Amministratore</option><option ${user.role==='Super amministratore'?'selected':''}>Super amministratore</option><option ${user.role==='Gestione ordini'?'selected':''}>Gestione ordini</option></select><button class="crm-row-action" data-toggle-user="${user.id}">${user.status==='Attivo'?'Disattiva':'Attiva'}</button></article>`).join('')}</div></section></div>`
    };
    const nav=[
      ['general','Generali','settings'],
      ['sales','Vendite','payments'],
      ['shipping','Spedizioni','shipping'],
      ['users','Utenti','customers']
    ];
    return `${adminPageHeader(`<button class="btn dark small" data-save-settings>Salva impostazioni</button>`)}
      <div class="crm-settings-layout">
        <nav class="crm-settings-nav">${nav.map(([id,label,icon])=>`<button data-settings-tab="${id}" class="${settingsTab===id?'active':''}">${adminIcon(icon)} ${label}</button>`).join('')}</nav>
        ${panels[settingsTab]||panels.general}
      </div>`;
  }

  function legalPage(type){
    const map={
      privacy:['Privacy Policy','Titolare del trattamento: [RAGIONE SOCIALE DA CONFERMARE], [INDIRIZZO DA INSERIRE], [EMAIL DA INSERIRE].'],
      cookie:['Cookie Policy','Il sito utilizza esclusivamente i cookie necessari al corretto funzionamento dei servizi disponibili.'],
      termini:['Termini e condizioni','Venditore: [RAGIONE SOCIALE DA CONFERMARE], [PARTITA IVA DA INSERIRE], [INDIRIZZO DA INSERIRE].'],
      'spedizioni-resi':['Spedizioni e resi','Tempi, costi e condizioni di spedizione sono riportati nella presente pagina e nel riepilogo dell’ordine.']
    };const [title,intro]=map[type];
    return `<div class="page"><section class="page-hero"><div class="container narrow"><div class="eyebrow">Informazioni legali</div><h1>${title}</h1><p>Consulta le informazioni relative all’utilizzo del sito e ai servizi offerti.</p></div></section><section class="section compact"><div class="container narrow legal"><p>${intro.replace(/\[(.*?)\]/g,'<span class="placeholder">[$1]</span>')}</p><h2>1. Ambito</h2><p>La presente pagina descrive le condizioni relative all’utilizzo del sito e agli acquisti effettuati attraverso i servizi disponibili.</p><h2>2. Prodotti e ordini</h2><p>Descrizioni, prezzi, disponibilità e tempi di preparazione sono riportati nelle rispettive schede prodotto.</p><h2>3. Contatti</h2><p>WhatsApp: ${D.brand.whatsapp}. Email: <span class="placeholder">[EMAIL DA INSERIRE]</span>.</p><h2>4. Aggiornamenti</h2><p>Data ultima revisione: 3 agosto 2026.</p></div></section></div>`;
  }
  function favoritesPage(){
    const ps=favorites.map(findProduct).filter(Boolean);
    return `<div class="page"><section class="page-hero"><div class="container"><h1>Preferiti</h1><p>Salvati localmente in questo browser.</p></div></section><section class="section compact"><div class="container">${ps.length?`<div class="grid cols-4 product-grid-mobile">${ps.map(p=>productCard(p)).join('')}</div>`:`<div class="empty"><h2>Nessun preferito</h2><a class="btn dark" href="#/shop">Esplora lo shop</a></div>`}</div></section></div>`;
  }
  function notFound(){return `<div class="page"><section class="page-hero"><div class="container"><h1>Pagina non trovata.</h1><a class="btn dark" href="#/">Torna alla home</a></div></section></div>`}

  function render(){
    const r=route();
    const crmRoute=['/crm','/admin'].includes(r)||(r==='/account'&&(session.role==='admin'||session.role==='superadmin'));
    const customerRoute=(r==='/account'&&['b2c','b2b'].includes(session.role))||(r==='/shop-b2b'&&session.role==='b2b');
    document.body.classList.toggle('crm-mode',crmRoute);
    document.body.classList.toggle('account-mode',customerRoute);
    document.body.classList.remove('admin-nav-open');
    document.body.classList.remove('customer-menu-open');
    document.body.classList.remove('admin-sidebar-collapsed');
    updateHeader();
    let html='';
    if(r==='/')html=home();
    else if(r==='/shop')html=shop();
    else if(r.startsWith('/prodotto/'))html=productPage(r.split('/')[2]);
    else if(r==='/collections')html=collectionsPage();
    else if(r==='/personalizzazioni')html=customPage();
    else if(r==='/chi-siamo'||r==='/come-lavoriamo'||r==='/contatti')html=genericPage(r.slice(1));
    else if(r==='/misure')html=sizesPage();
    else if(r==='/faq')html=faqPage();
    else if(r==='/rivenditori')html=resellerPage();
    else if(r==='/login')html=loginPage();
    else if(r==='/account')html=accountPage();
    else if(r==='/crm'||r==='/admin')html=(session.role==='admin'||session.role==='superadmin')?adminPage():adminLoginPage();
    else if(r==='/shop-b2b')html=b2bShop();
    else if(r==='/carrello')html=cartPage();
    else if(r==='/checkout')html=checkout();
    else if(r==='/preferiti')html=favoritesPage();
    else if(['/privacy','/cookie','/termini','/spedizioni-resi'].includes(r))html=legalPage(r.slice(1));
    else html=notFound();
    $('#main').innerHTML=html;
    document.title=pageTitle(r);
    bindGlobal();
  }

  function pageTitle(r){
    const p=r.startsWith('/prodotto/')?findProduct(r.split('/')[2])?.name:null;
    const names={'/':'Calde Nanne di Milly | Comfort artigianale','/shop':'Shop | Calde Nanne di Milly','/collections':'Collezioni | Calde Nanne di Milly','/personalizzazioni':'Personalizzazioni | Calde Nanne di Milly','/rivenditori':'Area Rivenditori | Calde Nanne di Milly','/account':'Account | Calde Nanne di Milly','/shop-b2b':'Shop B2B riservato | Calde Nanne di Milly','/crm':'CRM | Calde Nanne di Milly','/admin':'CRM | Calde Nanne di Milly'};
    return p?`${p} | Calde Nanne di Milly`:(names[r]||'Calde Nanne di Milly');
  }

  function bindGlobal(){
    bindCards();
    $('#newsletter-form')?.addEventListener('submit',e=>{e.preventDefault();toast('Iscrizione registrata');e.target.reset()});
    $$('.site-form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();toast('Richiesta inviata');f.reset()}));
    $('#b2b-request-form')?.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.target);state.b2bRequests.unshift({id:`R-${String(42+state.b2bRequests.length).padStart(3,'0')}`,date:new Date().toLocaleDateString('it-IT'),company:fd.get('Ragione sociale'),contact:fd.get('Referente'),city:fd.get('Città')||'—',type:fd.get('Tipologia attività')||'—',status:'Nuova'});log('Nuova richiesta B2B acquisita dal modulo pubblico');e.target.reset();toast('Richiesta B2B registrata nel CRM')});
    const loginForm=$('#login-form');
    const loginEmail=$('#login-email');
    const loginPassword=$('#login-password');
    const loginError=$('#login-error');

    const completeLogin=role=>{
      const credential=ACCESS_CREDENTIALS[role];
      if(!credential)return;
      session={...credential.session};
      accountTab='overview';
      save();
      go(role==='admin'?'/crm':'/account');
    };

    loginForm?.addEventListener('submit',event=>{
      event.preventDefault();
      const email=(loginEmail?.value||'').trim().toLowerCase();
      const password=loginPassword?.value||'';
      const match=Object.entries(ACCESS_CREDENTIALS).find(([,credential])=>
        credential.email.toLowerCase()===email&&credential.password===password
      );
      if(!match){
        if(loginError)loginError.hidden=false;
        loginForm.classList.remove('login-shake');
        requestAnimationFrame(()=>loginForm.classList.add('login-shake'));
        loginPassword?.focus();
        return;
      }
      if(loginError)loginError.hidden=true;
      completeLogin(match[0]);
    });

    $$('[data-fill-credentials]').forEach(button=>button.addEventListener('click',()=>{
      const credential=ACCESS_CREDENTIALS[button.dataset.fillCredentials];
      if(!credential||!loginEmail||!loginPassword)return;
      loginEmail.value=credential.email;
      loginPassword.value=credential.password;
      if(loginError)loginError.hidden=true;
      loginForm?.classList.remove('login-shake');
      loginEmail.focus();
      toast(`${credential.label}: credenziali compilate`);
    }));

    $('#toggle-login-password')?.addEventListener('click',event=>{
      if(!loginPassword)return;
      const visible=loginPassword.type==='text';
      loginPassword.type=visible?'password':'text';
      event.currentTarget.textContent=visible?'Mostra':'Nascondi';
    });

    $$('[data-access-role]').forEach(button=>button.onclick=()=>{
      const role=button.dataset.accessRole;
      if(ACCESS_CREDENTIALS[role])completeLogin(role);
    });
    $('#logout')?.addEventListener('click',logout);
    $$('[data-admin-logout]').forEach(button=>button.addEventListener('click',()=>{
      if(confirm('Uscire dall’account amministrativo?')) logout();
    }));
    $$('[data-account-tab]').forEach(b=>b.onclick=()=>{accountTab=b.dataset.accountTab;if(route()!=='/account')go('/account');else render()});
    $$('[data-admin-tab]').forEach(b=>b.onclick=()=>{adminTab=b.dataset.adminTab;document.body.classList.remove('admin-nav-open');render()});
    $('#pd-add')?.addEventListener('click',()=>{const p=findProduct(route().split('/')[2]);addToCart(p.id,Number($('#pd-qty').value),{size:$('#pd-size').value,color:$('#pd-color').value,custom:$('#pd-custom')?.value||'',petName:$('#pd-name')?.value||''})});
    $$('[data-thumb]').forEach(b=>b.onclick=()=>$('#main-product-image').src=b.dataset.thumb);
    $$('[data-cart-qty]').forEach(i=>i.onchange=()=>{const x=cart.find(x=>x.lineId===i.dataset.cartQty);if(x)x.qty=Math.max(1,Number(i.value));save();render()});
    $$('[data-remove]').forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.lineId!==b.dataset.remove);save();render()});
    $('#checkout-form')?.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.target);const total=cartSubtotal()+(cartSubtotal()>=89?0:6.9);const id=`CN-2026-${String(109+state.orders.length).padStart(4,'0')}`;state.orders.unshift({id,date:new Date().toLocaleDateString('it-IT'),customer:`${fd.get('name')} ${fd.get('surname')}`,channel:session.role==='b2b'?'B2B':'B2C',status:'Nuovo',total,items:cart.reduce((s,x)=>s+x.qty,0),payment:fd.get('payment')});cart=[];log(`Creato ordine ${id}`);save();showModal('Ordine registrato',`<p>Il tuo ordine <strong>${id}</strong> è stato registrato correttamente.</p><button class="btn dark" data-close-modal>Chiudi</button>`)});
    bindCustomerPortal(); bindShopFilters(); bindAdmin();
  }

  function bindCustomerPortal(){
    const toggle=$('#customer-menu-toggle');
    const menu=$('#customer-mobile-menu');
    const setMenu=open=>{
      document.body.classList.toggle('customer-menu-open',open);
      menu?.classList.toggle('open',open);
      if(toggle){
        toggle.innerHTML=open?customerIcon('close'):customerIcon('menu');
        toggle.setAttribute('aria-label',open?'Chiudi menu':'Apri menu');
      }
    };
    toggle?.addEventListener('click',()=>setMenu(!document.body.classList.contains('customer-menu-open')));
    $('#customer-bottom-menu')?.addEventListener('click',()=>setMenu(!document.body.classList.contains('customer-menu-open')));
    $('#customer-logout')?.addEventListener('click',logout);
    $('#customer-mobile-logout')?.addEventListener('click',logout);
    $$('#customer-mobile-menu a, #customer-mobile-menu button[data-account-tab]').forEach(element=>element.addEventListener('click',()=>setMenu(false)));

    $$('[data-customer-order]').forEach(button=>button.addEventListener('click',()=>{
      const order=state.orders.find(item=>item.id===button.dataset.customerOrder);
      if(order)openCustomerOrder(order);
    }));

    $$('[data-reorder-order]').forEach(button=>button.addEventListener('click',()=>{
      const order=state.orders.find(item=>item.id===button.dataset.reorderOrder);
      if(order)openReorderReview(order);
    }));

    $$('[data-download-order]').forEach(button=>button.addEventListener('click',()=>{
      const order=state.orders.find(item=>item.id===button.dataset.downloadOrder);
      if(!order)return;
      const totals=customerOrderTotals(order);
      const lines=[
        `CALDE NANNE DI MILLY`,
        `Riepilogo ordine ${order.id}`,
        `Data: ${order.date}`,
        `Stato: ${order.status}`,
        `Pagamento: ${order.payment}`,
        ``,
        ...totals.items.map(item=>`${item.qty} x ${item.product.name} — ${item.size}, ${item.color} — ${euro(item.unitPrice*item.qty)}`),
        ``,
        `Totale ordine: ${euro(order.total)}`
      ];
      const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download=`ordine-${order.id}.txt`;
      link.click();
      URL.revokeObjectURL(link.href);
    }));

    $$('[data-customer-product]').forEach(button=>button.addEventListener('click',()=>{
      const product=findProduct(button.dataset.customerProduct);
      if(!product)return;
      const b2b=button.dataset.productB2b==='true';
      const customer=currentB2B();
      const price=b2b?Number(product.b2b||product.price)*(1-(isDiscountValid(customer)?customer.discount:0)/100):Number(product.promo||product.price);
      showModal(product.name,`<div class="customer-product-modal"><img src="${img(product)}" alt="${product.name}"><div><span>${product.category}</span><h2>${product.name}</h2><p>${product.description}</p><strong>${euro(price)}</strong><div class="form-grid"><label>Misura<select id="customer-product-size">${product.sizes.map(size=>`<option>${size}</option>`).join('')}</select></label><label>Colore<select id="customer-product-color">${product.colors.map(color=>`<option>${color}</option>`).join('')}</select></label></div><div class="customer-product-modal-actions"><button class="btn light ${favorites.includes(product.id)?'saved':''}" data-modal-favorite="${product.id}">${customerIcon('saved')} ${favorites.includes(product.id)?'Salvato':'Salva prodotto'}</button><button class="btn dark" id="customer-modal-add">Aggiungi al carrello</button></div></div></div>`);
      $('[data-modal-favorite]')?.addEventListener('click',event=>{
        const id=event.currentTarget.dataset.modalFavorite;
        favorites=favorites.includes(id)?favorites.filter(item=>item!==id):[...favorites,id];
        save();
        event.currentTarget.classList.toggle('saved');
        event.currentTarget.innerHTML=`${customerIcon('saved')} ${favorites.includes(id)?'Salvato':'Salva prodotto'}`;
      });
      $('#customer-modal-add')?.addEventListener('click',()=>{
        addToCart(product.id,1,{size:$('#customer-product-size').value,color:$('#customer-product-color').value,b2b});
        closeModal();
      });
    }));

    const openAddressModal=address=>{
      const current=address||{label:'Casa',recipient:'',address:'',city:'',zip:'',province:'',default:false};
      showModal(address?'Modifica indirizzo':'Nuovo indirizzo',`<form id="customer-address-form"><div class="form-grid"><label>Etichetta<input required name="label" value="${safeAttr(current.label)}" placeholder="Casa, negozio, magazzino"></label><label>Destinatario<input required name="recipient" value="${safeAttr(current.recipient)}"></label><label class="full">Indirizzo<input required name="address" value="${safeAttr(current.address)}"></label><label>Città<input required name="city" value="${safeAttr(current.city)}"></label><label>CAP<input required name="zip" value="${safeAttr(current.zip)}"></label><label>Provincia<input required name="province" value="${safeAttr(current.province)}"></label><label class="customer-checkbox"><span><input type="checkbox" name="default" ${current.default?'checked':''}> Imposta come predefinito</span></label></div><button class="btn dark" style="margin-top:16px">Salva indirizzo</button></form>`);
      $('#customer-address-form').onsubmit=event=>{
        event.preventDefault();
        const data=new FormData(event.target);
        const addresses=customerAddresses();
        const makeDefault=data.has('default');
        if(makeDefault)addresses.forEach(item=>item.default=false);
        const record={id:address?.id||`addr${Date.now()}`,label:data.get('label'),recipient:data.get('recipient'),address:data.get('address'),city:data.get('city'),zip:data.get('zip'),province:data.get('province'),default:makeDefault};
        if(address)Object.assign(address,record);else addresses.push(record);
        if(!addresses.some(item=>item.default)&&addresses[0])addresses[0].default=true;
        save();closeModal();render();toast('Indirizzo salvato');
      };
    };
    $('[data-add-customer-address]')?.addEventListener('click',()=>openAddressModal());
    $$('[data-edit-customer-address]').forEach(button=>button.addEventListener('click',()=>{
      const address=customerAddresses().find(item=>item.id===button.dataset.editCustomerAddress);
      if(address)openAddressModal(address);
    }));
    $$('[data-delete-customer-address]').forEach(button=>button.addEventListener('click',()=>{
      const addresses=customerAddresses();
      const address=addresses.find(item=>item.id===button.dataset.deleteCustomerAddress);
      if(address&&confirm(`Eliminare l’indirizzo "${address.label}"?`)){
        state.customerPortal[customerRole()].addresses=addresses.filter(item=>item.id!==address.id);
        const remaining=customerAddresses();
        if(!remaining.some(item=>item.default)&&remaining[0])remaining[0].default=true;
        save();render();toast('Indirizzo eliminato');
      }
    }));

    $('#customer-profile-form')?.addEventListener('submit',event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      const profile=customerProfile();
      [...data.entries()].forEach(([key,value])=>profile[key]=value);
      if(customerRole()==='b2c')profile.newsletter=data.has('newsletter');
      if(customerRole()==='b2b'){
        const customer=currentB2B();
        customer.company=profile.company;
        customer.contact=profile.contact;
        customer.email=profile.email;
      }
      session.name=customerRole()==='b2b'?profile.contact:profile.firstName;
      save();render();toast('Profilo aggiornato');
    });

    $('#customer-support-form')?.addEventListener('submit',event=>{
      event.preventDefault();
      toast('Richiesta inviata');
      event.target.reset();
    });

    let customerOrderScope=$('[data-order-scope].active')?.dataset.orderScope||'active';
    const filterOrders=()=>{
      const term=($('#customer-order-search')?.value||'').trim().toLowerCase();
      const status=$('#customer-order-filter')?.value||'';
      let visible=0;
      $$('[data-customer-order-row]').forEach(row=>{
        const matchesScope=customerOrderScope==='all'||row.dataset.orderGroup===customerOrderScope;
        const matchesTerm=!term||(row.dataset.customerOrderRow||'').includes(term);
        const matchesStatus=!status||row.dataset.orderStatus===status;
        row.hidden=!(matchesScope&&matchesTerm&&matchesStatus);
        if(!row.hidden)visible+=1;
      });
      const empty=$('#customer-order-empty-filter');
      if(empty)empty.hidden=visible>0;
    };
    $$('[data-order-scope]').forEach(button=>button.addEventListener('click',()=>{
      customerOrderScope=button.dataset.orderScope;
      $$('[data-order-scope]').forEach(item=>item.classList.toggle('active',item===button));
      filterOrders();
    }));
    $('#customer-order-search')?.addEventListener('input',filterOrders);
    $('#customer-order-filter')?.addEventListener('change',filterOrders);

    $('#b2b-product-search')?.addEventListener('input',event=>{
      b2bShopFilters.search=event.target.value;
      clearTimeout(window._b2bTimer);
      window._b2bTimer=setTimeout(render,220);
    });
    $('#b2b-product-category')?.addEventListener('change',event=>{b2bShopFilters.category=event.target.value;render()});
    $('#b2b-product-sort')?.addEventListener('change',event=>{b2bShopFilters.sort=event.target.value;render()});

    $$('[data-download-invoice]').forEach(button=>button.addEventListener('click',()=>{
      const invoice=customerInvoices().find(item=>item.id===button.dataset.downloadInvoice);
      if(invoice)downloadInvoice(invoice);
    }));

    $$('[data-download-document]').forEach(button=>button.addEventListener('click',()=>{
      const documentData=state.customerPortal.b2b.documents.find(item=>item.id===button.dataset.downloadDocument);
      if(!documentData)return;
      const profile=state.customerPortal.b2b.profile;
      const text=[
        'CALDE NANNE DI MILLY',
        documentData.type,
        `Numero: ${documentData.number}`,
        `Data: ${documentData.date}`,
        `Cliente: ${profile.company}`,
        `Referente: ${profile.contact}`,
        documentData.amount?`Importo: ${euro(documentData.amount)}`:'',
        `Stato: ${documentData.status}`
      ].filter(Boolean).join('\n');
      downloadCustomerPdf(`${documentData.number}.pdf`,`CALDE NANNE DI MILLY - ${documentData.type.toUpperCase()}`,text.split('\n').slice(1));
    }));
  }

  function bindShopFilters(){
    const rerender=()=>render();
    $('#f-search')?.addEventListener('input',e=>{shopFilters.search=e.target.value;clearTimeout(window._st);window._st=setTimeout(rerender,250)});
    [['#f-category','category'],['#f-animal','animal'],['#f-size','size'],['#f-collection','collection'],['#f-availability','availability'],['#f-sort','sort']].forEach(([sel,key])=>$(sel)?.addEventListener('change',e=>{shopFilters[key]=e.target.value;rerender()}));
    $('#reset-filters')?.addEventListener('click',()=>{shopFilters={category:'',animal:'',size:'',material:'',collection:'',availability:'',search:'',sort:'featured'};go('/shop');render()});
  }

  function bindAdmin(){
    const closeAdminNav=()=>document.body.classList.remove('admin-nav-open');
    $('#admin-menu-toggle')?.addEventListener('click',()=>document.body.classList.toggle('admin-nav-open'));
    $('#admin-sidebar-close')?.addEventListener('click',closeAdminNav);
    $('#admin-overlay')?.addEventListener('click',closeAdminNav);
    $('#admin-notifications')?.addEventListener('click',()=>{adminTab='activity';render()});
    $('#crm-chart-period')?.addEventListener('change',event=>{dashboardPeriod=event.target.value;render()});
    $$('[data-content-tab]').forEach(button=>button.addEventListener('click',()=>{contentTab=button.dataset.contentTab;render()}));
    $$('[data-settings-tab]').forEach(button=>button.addEventListener('click',()=>{settingsTab=button.dataset.settingsTab;render()}));

    $('[data-save-content]')?.addEventListener('click',()=>{
      $$('[data-content-field]').forEach(field=>{state.cms[field.dataset.contentField]=field.value});
      log(`Aggiornati contenuti: ${contentTab}`);
      render();
      toast('Contenuti salvati');
    });

    $('[data-save-settings]')?.addEventListener('click',()=>{
      $$('[data-setting-field]').forEach(field=>{
        const key=field.dataset.settingField;
        if(field.type==='checkbox') state.settings[key]=field.checked;
        else if(field.type==='number') state.settings[key]=Number(field.value);
        else state.settings[key]=field.value;
      });
      log(`Aggiornate impostazioni: ${settingsTab}`);
      render();
      toast('Impostazioni salvate');
    });

    $$('[data-user-role]').forEach(select=>select.addEventListener('change',()=>{
      const user=state.adminUsers.find(item=>item.id===select.dataset.userRole);
      if(user){user.role=select.value;log(`Aggiornato ruolo utente ${user.name}`);toast('Ruolo aggiornato')}
    }));

    $$('[data-toggle-user]').forEach(button=>button.addEventListener('click',()=>{
      const user=state.adminUsers.find(item=>item.id===button.dataset.toggleUser);
      if(user){user.status=user.status==='Attivo'?'Sospeso':'Attivo';log(`Aggiornato stato utente ${user.name}`);render();toast('Stato utente aggiornato')}
    }));

    $('[data-add-admin]')?.addEventListener('click',()=>{
      showModal('Nuovo utente',`<form id="admin-user-form"><div class="form-grid"><label>Nome<input required name="name"></label><label>Email<input required type="email" name="email"></label><label>Ruolo<select name="role"><option>Amministratore</option><option>Gestione ordini</option><option>Super amministratore</option></select></label><label>Stato<select name="status"><option>Attivo</option><option>Sospeso</option></select></label></div><button class="btn dark" style="margin-top:16px">Aggiungi utente</button></form>`);
      $('#admin-user-form').onsubmit=event=>{
        event.preventDefault();
        const form=new FormData(event.target);
        state.adminUsers.push({id:`u${Date.now()}`,name:form.get('name'),email:form.get('email'),role:form.get('role'),status:form.get('status')});
        log(`Creato utente ${form.get('name')}`);
        closeModal();
        render();
        toast('Utente aggiunto');
      };
    });
    $$('[data-admin-go]').forEach(b=>b.addEventListener('click',()=>{adminTab=b.dataset.adminGo;closeAdminNav();render()}));

    const openExpenseModal=(expense=null)=>{
      const current=expense||{date:new Date().toLocaleDateString('it-IT'),supplier:'',description:'',category:'Materiali',net:0,vat:0,gross:0,status:'Pagato',recurring:false};
      showModal(expense?'Modifica costo':'Registra costo',`<form id="finance-expense-form"><div class="form-grid"><label>Data<input required name="date" value="${safeAttr(current.date)}"></label><label>Fornitore<input required name="supplier" value="${safeAttr(current.supplier)}"></label><label class="full">Descrizione<input required name="description" value="${safeAttr(current.description)}"></label><label>Categoria<select name="category">${['Materiali','Imballaggi','Spedizioni','Commissioni','Software','Marketing','Professionisti','Utenze','Affitto','Attrezzature','Altro'].map(category=>`<option ${current.category===category?'selected':''}>${category}</option>`).join('')}</select></label><label>Stato<select name="status"><option ${current.status==='Pagato'?'selected':''}>Pagato</option><option ${current.status==='Da pagare'?'selected':''}>Da pagare</option></select></label><label>Imponibile €<input required type="number" step=".01" min="0" name="net" value="${current.net}"></label><label>IVA €<input required type="number" step=".01" min="0" name="vat" value="${current.vat}"></label><label>Totale €<input required type="number" step=".01" min="0" name="gross" value="${current.gross}"></label><label><span><input type="checkbox" name="recurring" style="width:auto" ${current.recurring?'checked':''}> Costo ricorrente</span></label></div><button class="btn dark" style="margin-top:16px">${expense?'Salva costo':'Registra costo'}</button></form>`);
      const form=$('#finance-expense-form');
      const netInput=form.querySelector('[name="net"]');
      const vatInput=form.querySelector('[name="vat"]');
      const grossInput=form.querySelector('[name="gross"]');
      const calculateGross=()=>{grossInput.value=(Number(netInput.value||0)+Number(vatInput.value||0)).toFixed(2)};
      netInput.addEventListener('input',calculateGross);
      vatInput.addEventListener('input',calculateGross);
      form.onsubmit=event=>{
        event.preventDefault();
        const data=new FormData(event.target);
        const record={
          id:expense?.id||`e${Date.now()}`,
          date:data.get('date'),
          supplier:data.get('supplier'),
          description:data.get('description'),
          category:data.get('category'),
          net:Number(data.get('net')||0),
          vat:Number(data.get('vat')||0),
          gross:Number(data.get('gross')||0),
          status:data.get('status'),
          recurring:data.has('recurring')
        };
        if(expense) Object.assign(expense,record);
        else state.finance.expenses.unshift(record);
        log(`${expense?'Aggiornato':'Registrato'} costo ${record.description}`);
        closeModal();
        render();
        toast('Costo salvato');
      };
    };

    $('[data-add-expense]')?.addEventListener('click',()=>openExpenseModal());
    $$('[data-edit-expense]').forEach(button=>button.addEventListener('click',()=>{
      const expense=state.finance.expenses.find(item=>item.id===button.dataset.editExpense);
      if(expense)openExpenseModal(expense);
    }));
    $$('[data-delete-expense]').forEach(button=>button.addEventListener('click',()=>{
      const expense=state.finance.expenses.find(item=>item.id===button.dataset.deleteExpense);
      if(expense&&confirm(`Eliminare il costo "${expense.description}"?`)){
        state.finance.expenses=state.finance.expenses.filter(item=>item.id!==expense.id);
        log(`Eliminato costo ${expense.description}`);
        render();
        toast('Costo eliminato');
      }
    }));

    $$('[data-edit-costing]').forEach(button=>button.addEventListener('click',()=>{
      const product=findProduct(button.dataset.editCosting);
      if(!product)return;
      const costing=product.costing||{material:0,labor:0,packaging:0,overhead:0};
      showModal(`Costi · ${product.name}`,`<form id="finance-costing-form"><div class="form-grid"><label>Materiali €<input required type="number" step=".01" min="0" name="material" value="${costing.material}"></label><label>Lavorazione €<input required type="number" step=".01" min="0" name="labor" value="${costing.labor}"></label><label>Imballaggio €<input required type="number" step=".01" min="0" name="packaging" value="${costing.packaging}"></label><label>Costi indiretti €<input required type="number" step=".01" min="0" name="overhead" value="${costing.overhead}"></label></div><div class="crm-field-note">I costi inseriti sono riferiti a una singola unità di prodotto.</div><button class="btn dark" style="margin-top:16px">Salva costi</button></form>`);
      $('#finance-costing-form').onsubmit=event=>{
        event.preventDefault();
        const data=new FormData(event.target);
        product.costing={material:Number(data.get('material')||0),labor:Number(data.get('labor')||0),packaging:Number(data.get('packaging')||0),overhead:Number(data.get('overhead')||0)};
        log(`Aggiornati costi prodotto ${product.name}`);
        closeModal();
        render();
        toast('Costi prodotto aggiornati');
      };
    }));

    $('[data-save-finance]')?.addEventListener('click',()=>{
      $$('[data-finance-setting]').forEach(field=>{
        const key=field.dataset.financeSetting;
        state.finance[key]=field.type==='number'?Number(field.value||0):field.value;
      });
      log('Aggiornata configurazione finanziaria');
      render();
      toast('Parametri finanziari salvati');
    });

    $('[data-register-reserve]')?.addEventListener('click',()=>{
      showModal('Registra accantonamento',`<form id="finance-reserve-form"><div class="form-grid"><label>Fondo<select name="fund"><option value="vat">IVA</option><option value="social">Contributi</option><option value="tax">Imposte</option><option value="contingency">Fondo sicurezza</option></select></label><label>Importo €<input required type="number" step=".01" min="0.01" name="amount"></label><label class="full">Nota<input name="note" placeholder="Es. trasferimento su conto dedicato"></label></div><button class="btn dark" style="margin-top:16px">Registra</button></form>`);
      $('#finance-reserve-form').onsubmit=event=>{
        event.preventDefault();
        const data=new FormData(event.target);
        const key=data.get('fund');
        const labels={vat:'IVA',social:'Contributi',tax:'Imposte',contingency:'Fondo sicurezza'};
        const amount=Number(data.get('amount')||0);
        state.finance.reserveBalances[key]=Number(state.finance.reserveBalances[key]||0)+amount;
        state.finance.reserveTransfers.unshift({id:`r${Date.now()}`,date:new Date().toLocaleDateString('it-IT'),fund:labels[key],amount,note:data.get('note')});
        log(`Accantonato ${euro(amount)} nel fondo ${labels[key]}`);
        closeModal();
        render();
        toast('Accantonamento registrato');
      };
    });

    $('[data-edit-opening-balance]')?.addEventListener('click',()=>{
      showModal('Saldo iniziale',`<form id="finance-opening-form"><label>Liquidità iniziale €<input required type="number" step=".01" name="balance" value="${state.finance.openingCashBalance}"></label><button class="btn dark" style="margin-top:16px">Salva saldo</button></form>`);
      $('#finance-opening-form').onsubmit=event=>{
        event.preventDefault();
        state.finance.openingCashBalance=Number(new FormData(event.target).get('balance')||0);
        log('Aggiornato saldo iniziale di cassa');
        closeModal();
        render();
        toast('Saldo iniziale aggiornato');
      };
    });

    $('#finance-margin-filter')?.addEventListener('change',event=>{
      $$('[data-margin-band]').forEach(row=>row.hidden=!!event.target.value&&row.dataset.marginBand!==event.target.value);
    });
    $('#finance-expense-category')?.addEventListener('change',event=>{
      $$('[data-expense-category]').forEach(row=>row.hidden=!!event.target.value&&row.dataset.expenseCategory!==event.target.value);
    });

    $('[data-finance-setting="regime"]')?.addEventListener('change',event=>{
      state.finance.regime=event.target.value;
      render();
    });

    const filterRows=()=>{
      const term=($('[data-table-filter]')?.value||'').trim().toLowerCase();
      $$('[data-search-row]').forEach(row=>{
        const matchesText=!term||(row.dataset.searchRow||'').includes(term);
        const matchesCategory=!$('#admin-product-category')?.value||row.dataset.category===$('#admin-product-category').value;
        const matchesChannel=!$('#admin-order-channel')?.value||row.dataset.channel===$('#admin-order-channel').value;
        const matchesPayment=!$('#admin-payment-method')?.value||row.dataset.payment===$('#admin-payment-method').value;
        const matchesStock=!$('#admin-stock-filter')?.value||row.dataset.stockState===$('#admin-stock-filter').value;
        const matchesB2B=!$('#admin-b2b-status')?.value||row.dataset.b2bStatus===$('#admin-b2b-status').value;
        const matchesRequest=!$('#admin-request-filter')?.value||row.dataset.requestState===$('#admin-request-filter').value;
        const matchesMargin=!$('#finance-margin-filter')?.value||row.dataset.marginBand===$('#finance-margin-filter').value;
        const matchesExpense=!$('#finance-expense-category')?.value||row.dataset.expenseCategory===$('#finance-expense-category').value;
        row.hidden=!(matchesText&&matchesCategory&&matchesChannel&&matchesPayment&&matchesStock&&matchesB2B&&matchesRequest&&matchesMargin&&matchesExpense);
      });
      if($('#admin-shipping-status')){
        const selected=$('#admin-shipping-status').value;
        $$('[data-shipping-column]').forEach(col=>col.hidden=!!selected&&col.dataset.shippingColumn!==selected);
      }
    };
    $('[data-table-filter]')?.addEventListener('input',filterRows);
    ['#admin-product-category','#admin-order-channel','#admin-payment-method','#admin-stock-filter','#admin-b2b-status','#admin-request-filter','#admin-shipping-status'].forEach(sel=>$(sel)?.addEventListener('change',filterRows));

    const globalSearch=$('#admin-global-search');
    const globalResults=$('#admin-search-results');
    globalSearch?.addEventListener('input',()=>{
      const term=globalSearch.value.trim().toLowerCase();
      if(term.length<2){globalResults.classList.remove('open');globalResults.innerHTML='';return}
      const results=[
        ...state.orders.filter(o=>`${o.id} ${o.customer}`.toLowerCase().includes(term)).slice(0,3).map(o=>({tab:'orders',type:'Ordine',title:o.id,sub:o.customer})),
        ...state.products.filter(p=>`${p.name} ${p.category}`.toLowerCase().includes(term)).slice(0,3).map(p=>({tab:'products',type:'Prodotto',title:p.name,sub:p.category})),
        ...state.b2cCustomers.filter(c=>`${c.name} ${c.email}`.toLowerCase().includes(term)).slice(0,3).map(c=>({tab:'customers',type:'Cliente',title:c.name,sub:c.email})),
        ...state.b2bCustomers.filter(c=>`${c.company} ${c.contact}`.toLowerCase().includes(term)).slice(0,3).map(c=>({tab:'b2b',type:'Rivenditore',title:c.company,sub:c.contact})),
        ...state.finance.expenses.filter(e=>`${e.supplier} ${e.description} ${e.category}`.toLowerCase().includes(term)).slice(0,3).map(e=>({tab:'expenses',type:'Costo',title:e.description,sub:e.supplier}))
      ].slice(0,8);
      globalResults.innerHTML=results.length?results.map(r=>`<button data-global-tab="${r.tab}"><span>${r.type}</span><strong>${r.title}</strong><small>${r.sub}</small></button>`).join(''):`<div class="crm-search-empty">Nessun risultato</div>`;
      globalResults.classList.add('open');
      $$('[data-global-tab]',globalResults).forEach(b=>b.onclick=()=>{adminTab=b.dataset.globalTab;render()});
    });

    $('[data-admin-new-order]')?.addEventListener('click',()=>{
      showModal('Nuovo ordine',`<form id="quick-order-form"><div class="form-grid"><label>Cliente<input required name="customer"></label><label>Canale<select name="channel"><option>B2C</option><option>B2B</option></select></label><label>Totale<input required type="number" step=".01" min="0" name="total"></label><label>Pagamento<select name="payment"><option>Carta</option><option>PayPal</option><option>Bonifico</option></select></label><label>Articoli<input required type="number" min="1" value="1" name="items"></label><label>Stato<select name="status"><option>Nuovo</option><option>Pagamento in attesa</option><option>Pagato</option></select></label></div><button class="btn dark" style="margin-top:16px">Crea ordine</button></form>`);
      $('#quick-order-form').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);const id=`CN-2026-${String(109+state.orders.length).padStart(4,'0')}`;state.orders.unshift({id,date:new Date().toLocaleDateString('it-IT'),customer:fd.get('customer'),channel:fd.get('channel'),status:fd.get('status'),total:Number(fd.get('total')),items:Number(fd.get('items')),payment:fd.get('payment')});log(`Creato ordine ${id}`);closeModal();render();toast('Ordine creato')};
    });

    $$('[data-order-status]').forEach(s=>s.onchange=()=>{const o=state.orders.find(x=>x.id===s.dataset.orderStatus);o.status=s.value;log(`Ordine ${o.id}: stato aggiornato a ${s.value}`);toast('Stato ordine aggiornato')});
    $$('[data-request-status]').forEach(s=>s.onchange=()=>{const r=state.b2bRequests.find(x=>x.id===s.dataset.requestStatus);r.status=s.value;log(`Richiesta ${r.id}: stato aggiornato a ${s.value}`);toast('Richiesta aggiornata')});
    $$('[data-stock]').forEach(i=>i.onchange=()=>{const p=findProduct(i.dataset.stock);p.stock=Math.max(0,Number(i.value));log(`Magazzino ${p.name}: quantità impostata a ${p.stock}`);render()});
    $$('[data-b2b-edit]').forEach(b=>b.onclick=()=>editB2B(b.dataset.b2bEdit));
    $$('[data-product-edit]').forEach(b=>b.onclick=()=>editProduct(b.dataset.productEdit));
    $$('[data-product-duplicate]').forEach(b=>b.onclick=()=>{const p=clone(findProduct(b.dataset.productDuplicate));p.id=`p${Date.now()}`;p.slug=`${p.slug}-copia`;p.name+=` (copia)`;state.products.unshift(p);log(`Duplicato prodotto ${p.name}`);render()});
    $$('[data-product-delete]').forEach(b=>b.onclick=()=>{const p=findProduct(b.dataset.productDelete);if(confirm(`Eliminare ${p.name}?`)){state.products=state.products.filter(x=>x.id!==p.id);log(`Eliminato prodotto ${p.name}`);render()}});
    $('#new-product')?.addEventListener('click',()=>editProduct(null));
    $('#reset-data')?.addEventListener('click',()=>{if(confirm('Ripristinare tutti i dati iniziali?')){state=initialState();ensureCRMData();cart=[];favorites=[];save();render();toast('Dati ripristinati')}});
    $('#delete-data')?.addEventListener('click',()=>{if(confirm('Eliminare tutti i dati presenti?')){state={...initialState(),products:[],orders:[],b2cCustomers:[],b2bCustomers:[],b2bRequests:[],promos:[],activity:[]};ensureCRMData();cart=[];favorites=[];save();render();toast('Dati eliminati')}});
    $$('[data-invoice-view]').forEach(button=>button.addEventListener('click',()=>{
      const invoice=customerInvoices().find(item=>item.id===button.dataset.invoiceView);
      if(invoice)openInvoiceEditor(invoice);
    }));
    $$('[data-invoice-download]').forEach(button=>button.addEventListener('click',()=>{
      const invoice=customerInvoices().find(item=>item.id===button.dataset.invoiceDownload);
      if(invoice)downloadInvoice(invoice);
    }));
    $$('[data-invoice-send]').forEach(button=>button.addEventListener('click',()=>{
      const invoice=customerInvoices().find(item=>item.id===button.dataset.invoiceSend);
      if(invoice)openInvoiceSend(invoice);
    }));
    $('#invoice-status-filter')?.addEventListener('change',event=>{
      $$('[data-invoice-status]').forEach(row=>row.hidden=Boolean(event.target.value)&&row.dataset.invoiceStatus!==event.target.value);
    });
    $('[data-create-invoice]')?.addEventListener('click',()=>{
      const available=state.orders.filter(order=>order.channel==='B2B'&&!['Annullato','Rimborsato'].includes(order.status));
      showModal('Nuova fattura',`<form id="new-invoice-form"><label>Ordine B2B<select name="orderId">${available.map(order=>`<option value="${order.id}">${order.id} · ${order.customer} · ${euro(order.total)}</option>`).join('')}</select></label><div class="crm-field-note">La fattura viene generata a partire dall’ordine selezionato e potrà essere modificata successivamente.</div><button class="btn dark" style="margin-top:16px">Crea fattura</button></form>`);
      $('#new-invoice-form').onsubmit=event=>{
        event.preventDefault();
        const orderId=new FormData(event.target).get('orderId');
        const order=state.orders.find(item=>item.id===orderId);
        if(!order)return;
        if(!state.customerPortal.b2b.orderIds.includes(orderId))state.customerPortal.b2b.orderIds.push(orderId);
        const invoice=customerInvoices().find(item=>item.orderId===orderId);
        saveInvoiceMeta(invoice,{status:'Bozza'});
        closeModal();render();toast('Fattura creata in bozza');
      };
    });
    $('[data-invoice-export]')?.addEventListener('click',()=>{
      const lines=[['Numero','Ordine','Cliente','Emissione','Scadenza','Stato','Totale'],...customerInvoices().map(invoice=>[invoice.number,invoice.orderId,invoice.customer,invoice.date,invoice.dueDate,invoice.status,invoice.total.toFixed(2)])];
      const csv=lines.map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(';')).join('\n');
      downloadBlob(new Blob([csv],{type:'text/csv;charset=utf-8'}),'fatture.csv');
    });

    $('[data-new-customer]')?.addEventListener('click',()=>editCustomer(null));
    $$('[data-customer-view]').forEach(button=>button.addEventListener('click',()=>editCustomer(button.dataset.customerView)));
    $('[data-new-promo]')?.addEventListener('click',()=>editPromo(null));
    $$('[data-promo-edit]').forEach(button=>button.addEventListener('click',()=>editPromo(button.dataset.promoEdit)));
    $('[data-new-collection]')?.addEventListener('click',()=>editCollection(null));
    $$('[data-collection-edit]').forEach(button=>button.addEventListener('click',()=>editCollection(button.dataset.collectionEdit)));
    $$('[data-save]').forEach(b=>b.onclick=()=>toast('Modifica salvata'));
    $('[data-print]')?.addEventListener('click',()=>window.print());
    $('[data-export]')?.addEventListener('click',exportData);
    $$('[data-order-view]').forEach(button=>button.onclick=()=>{const order=state.orders.find(item=>item.id===button.dataset.orderView);if(order)openAdminOrder(order)});
    $('#media-upload')?.addEventListener('change',e=>{const prev=$('#media-preview');prev.innerHTML='';[...e.target.files].forEach(file=>{const r=new FileReader();r.onload=()=>{const d=document.createElement('div');d.className='card';d.innerHTML=`<img src="${r.result}" alt="${file.name}" style="aspect-ratio:1;object-fit:cover"><div style="padding:10px;font-size:.75rem">${file.name}</div>`;prev.append(d)};r.readAsDataURL(file)})});
  }

  function editCustomer(id){
    const existing=id?state.b2cCustomers.find(customer=>customer.id===id):null;
    const customer=existing||{id:`c${Date.now()}`,name:'',email:'',phone:'',status:'Attivo',registered:new Date().toLocaleDateString('it-IT'),spent:0,orders:0};
    const linkedOrders=state.orders.filter(order=>order.customer===customer.name);
    showModal(existing?`Cliente · ${customer.name}`:'Nuovo cliente',`<form id="customer-admin-form" class="admin-customer-modal">
      <div class="form-grid"><label>Nome e cognome<input required name="name" value="${safeAttr(customer.name)}"></label><label>Email<input required type="email" name="email" value="${safeAttr(customer.email)}"></label><label>Telefono<input name="phone" value="${safeAttr(customer.phone)}"></label><label>Stato<select name="status"><option ${customer.status==='Attivo'?'selected':''}>Attivo</option><option ${customer.status==='Newsletter'?'selected':''}>Newsletter</option><option ${customer.status==='Sospeso'?'selected':''}>Sospeso</option></select></label><label>Data registrazione<input name="registered" value="${safeAttr(customer.registered)}"></label><label>Valore acquistato €<input type="number" step=".01" min="0" name="spent" value="${Number(customer.spent||0)}"></label></div>
      ${existing?`<section class="admin-related-orders"><div><span>Storico collegato</span><strong>${linkedOrders.length} ordini trovati</strong></div>${linkedOrders.slice(0,5).map(order=>`<button type="button" data-order-view="${order.id}"><span>${order.id}<small>${order.date} · ${order.status}</small></span><strong>${euro(order.total)}</strong></button>`).join('')||'<p>Nessun ordine collegato al nominativo.</p>'}</section>`:''}
      <div class="crm-modal-actions"><button class="btn dark" type="submit">${existing?'Salva cliente':'Crea cliente'}</button></div>
    </form>`);
    $('#customer-admin-form').onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      Object.assign(customer,{name:data.get('name'),email:data.get('email'),phone:data.get('phone'),status:data.get('status'),registered:data.get('registered'),spent:Number(data.get('spent')||0)});
      customer.orders=state.orders.filter(order=>order.customer===customer.name).length||Number(customer.orders||0);
      if(!existing)state.b2cCustomers.unshift(customer);
      log(`${existing?'Aggiornato':'Creato'} cliente ${customer.name}`);
      closeModal();render();toast('Cliente salvato');
    };
    $$('#customer-admin-form [data-order-view]').forEach(button=>button.onclick=()=>{
      const order=state.orders.find(item=>item.id===button.dataset.orderView);
      if(order)openAdminOrder(order);
    });
  }

  function editPromo(index=null){
    const existing=index!==null?state.promos[Number(index)]:null;
    const promo=existing||{code:'',discount:'10%',scope:'Tutto lo shop',status:'Attivo',expiry:'31/12/2026'};
    showModal(existing?`Promozione · ${promo.code}`:'Nuovo codice promozionale',`<form id="promo-admin-form"><div class="form-grid"><label>Codice<input required name="code" value="${safeAttr(promo.code)}"></label><label>Sconto<input required name="discount" value="${safeAttr(promo.discount)}" placeholder="10% oppure 8 €"></label><label class="full">Ambito<input required name="scope" value="${safeAttr(promo.scope)}"></label><label>Stato<select name="status"><option ${promo.status==='Attivo'?'selected':''}>Attivo</option><option ${promo.status==='Programmato'?'selected':''}>Programmato</option><option ${promo.status==='Sospeso'?'selected':''}>Sospeso</option><option ${promo.status==='Scaduto'?'selected':''}>Scaduto</option></select></label><label>Scadenza<input required name="expiry" value="${safeAttr(promo.expiry)}"></label></div><div class="crm-modal-actions"><button class="btn dark" type="submit">${existing?'Salva promozione':'Crea promozione'}</button></div></form>`);
    $('#promo-admin-form').onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      Object.assign(promo,{code:String(data.get('code')).trim().toUpperCase(),discount:data.get('discount'),scope:data.get('scope'),status:data.get('status'),expiry:data.get('expiry')});
      if(!existing)state.promos.unshift(promo);
      log(`${existing?'Aggiornata':'Creata'} promozione ${promo.code}`);
      closeModal();render();toast('Promozione salvata');
    };
  }

  function editCollection(index=null){
    const existing=index!==null?state.collections[Number(index)]:null;
    const collection=existing||{name:'',slug:'',description:''};
    const originalName=collection.name;
    showModal(existing?`Collezione · ${collection.name}`:'Nuova collezione',`<form id="collection-admin-form"><div class="form-grid"><label>Nome<input required name="name" value="${safeAttr(collection.name)}"></label><label>Slug<input name="slug" value="${safeAttr(collection.slug||'')}"></label><label class="full">Descrizione<textarea required name="description">${safeAttr(collection.description)}</textarea></label></div><div class="crm-field-note">Se modifichi il nome, i prodotti già associati verranno aggiornati automaticamente.</div><div class="crm-modal-actions"><button class="btn dark" type="submit">${existing?'Salva collezione':'Crea collezione'}</button></div></form>`);
    $('#collection-admin-form').onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      const nextName=String(data.get('name')).trim();
      const nextSlug=String(data.get('slug')||nextName.toLowerCase().replace(/[^a-z0-9àèéìòù]+/g,'-')).replace(/^-|-$/g,'');
      Object.assign(collection,{name:nextName,slug:nextSlug,description:data.get('description')});
      if(existing&&originalName!==nextName)state.products.forEach(product=>{if(product.collection===originalName)product.collection=nextName});
      if(!existing)state.collections.push(collection);
      log(`${existing?'Aggiornata':'Creata'} collezione ${collection.name}`);
      closeModal();render();toast('Collezione salvata');
    };
  }

  function openAdminOrder(order){
    showModal(order.id,`<form id="admin-order-detail-form" class="admin-order-detail-form"><div class="info-list"><div><span>Cliente</span><strong>${order.customer}</strong></div><div><span>Canale</span><strong>${order.channel}</strong></div><div><span>Stato</span><strong>${order.status}</strong></div><div><span>Pagamento</span><strong>${order.payment}</strong></div><div><span>Totale</span><strong>${euro(order.total)}</strong></div></div><label style="margin-top:18px">Tracking<input name="tracking" value="${safeAttr(order.tracking||'')}" placeholder="Codice tracking"></label><label style="margin-top:12px">Note interne<textarea name="internalNotes">${safeAttr(order.internalNotes||'')}</textarea></label><div class="crm-modal-actions"><button class="btn dark" type="submit">Salva e chiudi</button></div></form>`);
    $('#admin-order-detail-form').onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      order.tracking=data.get('tracking');
      order.internalNotes=data.get('internalNotes');
      log(`Aggiornato dettaglio ordine ${order.id}`);
      closeModal();render();toast('Ordine aggiornato');
    };
  }

  function editB2B(id){
    const c=state.b2bCustomers.find(x=>x.id===id);showModal(`Condizioni · ${c.company}`,`<form id="b2b-edit-form"><div class="form-grid"><label>Sconto personale %<input name="discount" type="number" min="0" max="100" value="${c.discount}"></label><label>Ordine minimo<input name="minOrder" type="number" min="0" value="${c.minOrder}"></label><label>Data inizio<input name="start" value="${c.start}"></label><label>Data scadenza<input name="end" value="${c.end}"></label><label>Stato<select name="status"><option ${c.status==='Attivo'?'selected':''}>Attivo</option><option ${c.status==='Sospeso'?'selected':''}>Sospeso</option></select></label><label class="full">Nota interna<textarea name="note">${c.note}</textarea></label></div><div class="notice" style="margin-top:14px">Autore: ${session.name} · Ultima modifica: ${c.lastEdit}</div><button class="btn dark" style="margin-top:16px">Salva condizioni</button></form>`);
    $('#b2b-edit-form').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);Object.assign(c,{discount:Number(fd.get('discount')),minOrder:Number(fd.get('minOrder')),start:fd.get('start'),end:fd.get('end'),status:fd.get('status'),note:fd.get('note'),author:session.name,lastEdit:new Date().toLocaleDateString('it-IT')});log(`Aggiornate condizioni B2B di ${c.company}: sconto ${c.discount}%`);closeModal();render();toast('Condizioni B2B aggiornate')};
  }

  function editProduct(id){
    const p=id?findProduct(id):{id:`p${Date.now()}`,name:'',slug:'',category:'Sacchi nanna',animal:'Cane e gatto',price:0,promo:null,b2b:0,b2bEnabled:false,stock:0,reserved:0,minStock:3,sizes:['S','M'],colors:['Beige'],material:'',collection:'Nanne Naturali',badge:'Nuovo',featured:false,new:true,bestSeller:false,description:'',care:'Lavaggio delicato.',prep:'3–5 giorni lavorativi',customizable:true,costing:{material:0,labor:0,packaging:0,overhead:0}};
    showModal(id?`Modifica ${p.name}`:'Nuovo prodotto',`<form id="product-edit-form"><div class="form-grid"><label>Nome<input required name="name" value="${p.name}"></label><label>Slug<input name="slug" value="${p.slug}"></label><label>Categoria<select name="category">${['Sacchi nanna','Cucce e cuscini','Copertine','Borse','Accessori'].map(x=>`<option ${p.category===x?'selected':''}>${x}</option>`).join('')}</select></label><label>Animale<select name="animal">${['Cane','Gatto','Cane e gatto'].map(x=>`<option ${p.animal===x?'selected':''}>${x}</option>`).join('')}</select></label><label>Prezzo B2C<input required type="number" step=".01" name="price" value="${p.price}"></label><label>Prezzo B2B<input type="number" step=".01" name="b2b" value="${p.b2b}"></label><label>Disponibilità<input type="number" name="stock" value="${p.stock}"></label><label>Materiale<input name="material" value="${p.material}"></label><label>Costo materiali €<input type="number" step=".01" min="0" name="costMaterial" value="${p.costing?.material||0}"></label><label>Costo lavorazione €<input type="number" step=".01" min="0" name="costLabor" value="${p.costing?.labor||0}"></label><label>Costo imballaggio €<input type="number" step=".01" min="0" name="costPackaging" value="${p.costing?.packaging||0}"></label><label>Costi indiretti €<input type="number" step=".01" min="0" name="costOverhead" value="${p.costing?.overhead||0}"></label><label class="full">Descrizione<textarea name="description">${p.description}</textarea></label><label>Immagini<input type="file" name="images" accept="image/*" multiple></label><label><span><input type="checkbox" name="b2bEnabled" style="width:auto" ${p.b2bEnabled?'checked':''}> Disponibile B2B</span></label><label><span><input type="checkbox" name="featured" style="width:auto" ${p.featured?'checked':''}> In evidenza</span></label><label><span><input type="checkbox" name="customizable" style="width:auto" ${p.customizable?'checked':''}> Personalizzabile</span></label></div><button class="btn dark" style="margin-top:16px">Salva prodotto</button></form>`);
    $('#product-edit-form').onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);Object.assign(p,{name:fd.get('name'),slug:fd.get('slug')||fd.get('name').toLowerCase().replace(/[^a-z0-9àèéìòù]+/g,'-'),category:fd.get('category'),animal:fd.get('animal'),price:Number(fd.get('price')),b2b:Number(fd.get('b2b')),stock:Number(fd.get('stock')),material:fd.get('material'),costing:{material:Number(fd.get('costMaterial')||0),labor:Number(fd.get('costLabor')||0),packaging:Number(fd.get('costPackaging')||0),overhead:Number(fd.get('costOverhead')||0)},description:fd.get('description'),b2bEnabled:fd.has('b2bEnabled'),featured:fd.has('featured'),customizable:fd.has('customizable')});if(!id)state.products.unshift(p);log(`${id?'Aggiornato':'Creato'} prodotto ${p.name}`);closeModal();render();toast('Prodotto salvato')};
  }

  function showModal(title,body){document.body.classList.add('modal-open');$('#modal-root').innerHTML=`<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${title}</h2><button class="icon-btn" data-close-modal aria-label="Chiudi">×</button></div>${body}</div></div>`;$('.modal-backdrop').onclick=e=>{if(e.target.classList.contains('modal-backdrop'))closeModal()};$$('[data-close-modal]').forEach(b=>b.onclick=closeModal)}
  function closeModal(){document.body.classList.remove('modal-open');$('#modal-root').innerHTML=''}
  function logout(){session={role:'visitor',name:'Visitatore'};save();go('/')}
  function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='calde-nanne-dati.json';a.click();URL.revokeObjectURL(a.href)}
  window.addEventListener('hashchange',render);
  render();
})();
