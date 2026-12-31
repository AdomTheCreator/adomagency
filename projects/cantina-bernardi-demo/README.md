# Cantina Bernardi — build EdgeOne

## Deploy rapido
1. Comprimi o carica il contenuto della cartella, mantenendo `index.html` nella root.
2. In EdgeOne Pages usa la root del progetto come **Output Directory**. Non è necessario alcun comando di build.
3. Collega il dominio e abilita HTTPS.
4. `edgeone.json` applica redirect 301 e intestazioni di sicurezza/cache.

## Moduli
Per la demo le richieste vengono salvate nel `localStorage` del browser e appaiono in `/admin/`. Per la produzione:
- esegui `supabase/schema.sql`;
- inserisci Supabase URL e anon key in `assets/js/config.js`;
- non inserire mai la service role nel frontend;
- restringi le policy RLS in base ai ruoli amministrativi reali.

## Accesso amministrativo demo
- Email: `admin@cantinabernardi.demo`
- Password: `Bernardi1931!`

## Dati non pubblicati intenzionalmente
Orari, prezzi, capienze, schede tecniche complete, condizioni di prenotazione e dettagli del parcheggio non sono stati inventati. Devono essere confermati dalla cantina.

## Asset
Le fotografie e il logo presenti nella build derivano dal sito ufficiale Cantina Bernardi. Sono stati salvati localmente e convertiti in WebP.

## Immagini editoriali provvisorie

Le fotografie del vecchio sito sono state sostituite con immagini editoriali generate e ottimizzate localmente in WebP. Sono asset dimostrativi coerenti con la nuova direzione visiva e non documentano necessariamente gli spazi, gli edifici o le singole bottiglie reali della cantina. Prima della pubblicazione definitiva devono essere approvate dalla proprietà o sostituite con un servizio fotografico professionale.

La sezione contatti utilizza una mappa grafica monocromatica; il pulsante di navigazione apre invece la posizione tramite Google Maps.


## Changelog v1.0.2

- Uniformato il colore di tutti i label editoriali `.eyebrow` al medesimo oro `#d6b08b`.
- Rimossi gli override cromatici specifici delle singole pagine.


## Palette ufficiale

La build utilizza esclusivamente la palette approvata, con eventuali trasparenze derivate dagli stessi colori:

- Borgogna: `#682d3a`
- Avorio: `#f2eee6`
- Antracite: `#171515`
- Oro: `#d6b08b`

## Changelog v1.1.0

- Impostata la palette ufficiale su tutto il sito e nell’area amministrativa.
- Eliminati rame, oliva, bianchi puri e grigi non coerenti come colori autonomi.
- Uniformati hover, focus, label, timeline, badge, sfondi delle card e stati dei moduli usando soltanto i quattro colori approvati e relative trasparenze.


## Redesign editoriale v1.1.0
Nuova direzione visiva originale ispirata a layout editoriali vinicoli contemporanei: tipografia sovradimensionata, composizioni asimmetriche, archi fotografici, cerchi, numerazioni e spaziatura da magazine. La palette resta limitata a #682d3a, #f2eee6, #171515 e #d6b08b.


## v2.0.1
- Inseriti orari di apertura forniti dal cliente nella pagina Contatti e nei dati strutturati Winery.
