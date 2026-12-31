# LE CRÌ — EdgeOne Editorial Refined

Build statica HTML/CSS/JavaScript pronta per Tencent EdgeOne Pages.

## Credenziali demo area admin
- Email: admin@lecri-demo.it
- Password: LeCriDemo2026!

L’area admin gestisce solamente modifiche dei viaggi e richieste di contatto. Dati e modifiche sono salvati nel localStorage del browser.

## Pubblicazione
Caricare il contenuto della cartella alla radice del progetto EdgeOne. Non unire questa build a versioni precedenti.

## Aggiornamento pagina Chi siamo
La pagina è stata ricostruita usando come fonte i contenuti pubblicati sul sito ufficiale di Le CRì, con copy modernizzato e layout editoriale coerente con la nuova direzione visiva. Non sono stati aggiunti anni di fondazione, premi, numeri di clienti o altri dati non verificati.

## Correzione banner cookie
- pulsanti Accetta, Rifiuta e Preferenze gestiti tramite eventi delegati;
- pannello riapribile dal footer e dalla Cookie Policy;
- salvataggio preferenze con fallback sicuro;
- chiusura tramite pulsante, clic esterno ed ESC;
- focus da tastiera confinato nel pannello;
- asset JavaScript e CSS rinominati per evitare la cache della precedente versione difettosa.


## Correzione titolo editoriale
È stato aumentato il line-height e ridimensionato il titolo grande della sezione preventivo guidato per impedire la sovrapposizione delle righe su desktop, tablet e mobile. Il CSS è stato rinominato in `site-title-v4.css` per evitare cache obsolete su EdgeOne.

## Aggiornamento tipografico v5
- aumentata l'interlinea dei titoli editoriali su tutte le pagine;
- aumentata l'interlinea dei paragrafi, delle citazioni e dei testi nelle card;
- corrette le gerarchie responsive su desktop, tablet e smartphone;
- eliminati i riferimenti al precedente foglio stile per evitare cache obsolete su EdgeOne.


## Correzione tipografica v6
Interlinea e dimensioni dei titoli editoriali riviste su desktop, tablet e mobile. Il foglio stile è stato rinominato per evitare cache obsolete.


## Correzione tipografica v7
I titoli editoriali più complessi usano righe controllate singolarmente: spaziatura compatta, piccoli scostamenti orizzontali e margini applicati solo dove le forme del carattere potrebbero sovrapporsi.

- Aggiornamento v8: titolo della sezione “Appunti di viaggio” disposto su due righe editoriali lunghe, senza spaziature verticali eccessive.

## Area amministrativa locale

La pagina `admin.html` include una prima gestione completa del sito senza database esterno.

Credenziali demo:

- Email: `admin@lecri-demo.it`
- Password: `LeCriDemo2026!`

Funzioni disponibili:

- dashboard con viaggi attivi, partenze e richieste;
- creazione e modifica dei viaggi;
- duplicazione, archiviazione, ripristino ed eliminazione;
- caricamento locale di un'immagine per il viaggio;
- gestione delle richieste con stati e note interne;
- esportazione delle richieste in CSV;
- backup e ripristino dei dati tramite JSON;
- controllo dello spazio utilizzato nel browser.

I dati sono salvati nel `localStorage` del browser. Di conseguenza questa versione è adatta alla demo e alla definizione del flusso di lavoro, ma non sincronizza le modifiche tra dispositivi o browser differenti. Il catalogo legge i viaggi aggiunti localmente e apre le nuove proposte nella pagina dinamica `viaggio.html`.

## Revisione mobile

La build include un foglio stile separato `assets/css/mobile-layout-v1.css` che modifica esclusivamente le visualizzazioni sotto 820 px. Sono stati rivisti header, menu, hero, collage, filtri, catalogo, card, moduli, footer, cookie banner e pannello amministrativo. L'area admin utilizza inoltre una navigazione inferiore mobile, tabelle trasformate in schede e drawer a schermo intero.
