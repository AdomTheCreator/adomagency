# Villa Da Rio — build EdgeOne

Build statica multipagina pronta per il caricamento diretto su EdgeOne Makers/Pages. `index.html` si trova alla radice dello ZIP.

## Pubblicazione
1. Carica direttamente la cartella o lo ZIP su EdgeOne.
2. Mantieni `edge-functions/` e `edgeone.json` nella radice.
3. Collega il dominio `matrimoniopadova.it`.

## Invio automatico dei moduli
La build include `/edge-functions/api/contact.js`. Per inviare email automaticamente, configura nelle variabili d’ambiente EdgeOne:
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (mittente verificato, es. `Villa Da Rio <contatti@dominio.it>`)
- `CONTACT_TO_EMAIL` (facoltativa; default: `anastasianariuzzi@hotmail.it`)

Senza queste variabili il modulo apre una email precompilata verso l’indirizzo ufficiale, evitando di fingere che un messaggio sia stato consegnato.

## Contenuti
Testi, contatti e immagini derivano esclusivamente dal sito originale. Non sono state inventate recensioni, prezzi, pacchetti, orari, servizi aziendali o disponibilità per shooting.

## Verifica prima della pubblicazione
Le pagine Privacy e Cookie sono una base tecnica coerente con questa build, ma devono essere verificate e completate dal titolare o da un consulente con i dati legali effettivi prima della messa online definitiva.
