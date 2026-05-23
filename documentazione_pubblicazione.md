# EcoHeroes Web PC – Documentazione Pubblicazione

## Avvio locale
1. Estrarre lo ZIP.
2. Aprire `index.html` con Chrome, Firefox, Safari o Edge.

## Funzionalità principali
- Home desktop con accesso a Gioca, Missioni, Scatolone Fabbricone, Recycle Card e Impostazioni.
- Missioni progressive:
  1. Aula con 3 bidoni.
  2. Cortile scuola con 4 bidoni.
  3. Parco con 5 bidoni.
  4. Città con 5 bidoni + Piattaforma Ecologica.
- Personaggi interattivi: Ricicloman, EcoBubble, Mr Waste.
- Scatolone Fabbricone con lavoretti sbloccati a coppie.
- Recycle Card con sticker/bollini e missioni reali.
- Modulo Recycle Card con consenso privacy/disclaimer.
- Diploma EcoHero stampabile e salvabile in PDF tramite funzione di stampa browser.

## Privacy e dati
La web app usa solo `localStorage`; non invia dati a server esterni.
Prima della compilazione della Recycle Card viene mostrato un disclaimer con accettazione.
Per pubblicazione reale, far validare privacy policy e disclaimer.

## Browser target
Ottimizzato per:
- Chrome
- Firefox
- Safari
- Edge

## Pubblicazione
Può essere pubblicata come sito statico caricando tutta la cartella `EcoHeroes_Web_PC` su hosting statico.
Mantenere invariata la struttura:
- `index.html`
- `style.css`
- `data.js`
- `game.js`
- cartella `Asset/`

## Note tecniche
- Nessuna dipendenza esterna.
- Nessun backend.
- Audio generato dal browser.
- Diploma generato localmente in una nuova finestra e salvabile come PDF scegliendo “Salva come PDF” dalla finestra di stampa.

## Aggiornamento V5.4
- Mappa missioni ridistribuita sullo sfondo città/scuola/parco secondo il riferimento app.
- Aggiunti marker missione separati dalle card descrittive.
- Aggiunta Missione Segreta sbloccabile dopo il completamento delle 4 missioni principali.
- La Missione Segreta non altera il flusso base HOME → Missioni → Fabbricone → Recycle Card, ma aggiunge un contenuto extra di fine gioco.

## Aggiornamento V6 Step 5/6

### Diploma
La Recycle Card include ora:
- anteprima diploma;
- stampa;
- salvataggio in PDF tramite funzione nativa del browser.

In modalità guest il diploma nominativo resta disabilitato, coerentemente con l'assenza di dati personali.

### Credits
Aggiunta sezione Credits accessibile dalla Home e dalle Impostazioni.

Riconoscimenti:
- Sviluppato da Damiano Trotta
- Contatto: etika.app@mail.com
