PIZZA DA ANDREA — SITO STATICO EDGEONE
Versione: 2.0
Data: 2 agosto 2026

CONTENUTO
- index.html: home completa
- menu.html: menu dinamico con ricerca e filtro categorie
- admin.html: area riservata per gestione menu
- privacy.html e cookie.html
- 404.html
- assets/data/menu.json: dati iniziali del menu
- assets/config.js: configurazione sito e Supabase
- supabase-setup.sql: tabelle, sicurezza e dati iniziali
- sitemap.xml e robots.txt

PUBBLICAZIONE IMMEDIATA
Il sito pubblico funziona senza build e senza database.
Caricare l'intero contenuto della cartella nella root del progetto EdgeOne Pages.
Il menu viene letto da assets/data/menu.json.

AREA ADMIN — MODALITÀ LOCALE
Aprire /admin.html e selezionare “Apri gestione locale”.
È possibile:
- aggiungere pizze;
- modificare nome, ingredienti e prezzo;
- cambiare categoria;
- nascondere o eliminare una pizza;
- scegliere le pizze in evidenza nella home;
- scegliere le pizze del momento/stagionali;
- esportare il nuovo menu.json.

In modalità locale le modifiche rimangono nel browser usato.
Per pubblicarle senza Supabase:
1. esportare menu.json dall'area admin;
2. sostituire assets/data/menu.json;
3. ricaricare i file su EdgeOne.

AREA ADMIN ONLINE CON SUPABASE
Per rendere gli aggiornamenti immediatamente visibili a tutti e gestibili da qualsiasi dispositivo:
1. creare o scegliere un progetto Supabase;
2. eseguire supabase-setup.sql nell'editor SQL;
3. creare l'utente amministratore in Authentication > Users;
4. aprire assets/config.js;
5. inserire SUPABASE_URL e SUPABASE_ANON_KEY;
6. pubblicare nuovamente i file.

Non inserire mai la service_role key nel sito.
La anon key è prevista per l'uso nel browser; la sicurezza delle modifiche è gestita da login e Row Level Security.

MENU
I prezzi vuoti non vengono mostrati.
Gli ingredienti vuoti non generano testi tecnici o avvisi nel sito pubblico.
Le pizze con “Pizza del momento” attivo vengono mostrate nella sezione dedicata della home.
Le pizze con “In evidenza in home” attivo vengono mostrate nell'anteprima del menu.

SEO
Prima di inviare la sitemap a Google Search Console:
- sostituire il dominio presente in sitemap.xml con il dominio EdgeOne o il dominio personalizzato definitivo;
- valorizzare SITE_URL in assets/config.js;
- verificare canonical e Open Graph dopo l'assegnazione del dominio.

DATI DA VERIFICARE CON IL TITOLARE
- menu completo, ingredienti e prezzi;
- eventuali allergeni e variazioni;
- orari nei festivi e durante le ferie;
- identità legale e dati fiscali per le informative;
- utilizzo del numero mobile e di WhatsApp;
- fotografie reali della pizzeria e dei prodotti.

IMMAGINI
Per sostituire le immagini mantenere gli stessi nomi nella cartella assets/images:
- pizze-asporto.webp
- impasto.webp
- margherita.webp

COOKIE
Il sito pubblico non integra analytics, pixel, mappe incorporate o video incorporati.
I collegamenti esterni vengono aperti solo dopo il click dell'utente.
