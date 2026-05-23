# EcoHeroes Web PC – V6.2 Scatolone Fabbricone Progressivo

Baseline utilizzata: `EcoHeroes_Web_PC_v6_1_secret_recycle_fix.zip`.

## Intervento implementato

Questa versione ridefinisce lo Scatolone Fabbricone mantenendo invariata la UI generale del gioco.

### Catalogo lavoretti
Sono stati allineati:
- nomi;
- immagini;
- materiali;
- istruzioni step-by-step;
- difficoltà;
- reward.

Quando le immagini precedenti non erano coerenti con il nome del lavoretto, sono stati creati nuovi asset SVG dedicati nella cartella:

`Asset/scatolone_fabbricone/`

### Progressione sblocchi

- START: 3 lavoretti già disponibili
  - Portapenne Riciclato
  - Segnalibro Ecologico
  - Fioriera Mini

- Dopo Missione 1:
  - Razzo Bottiglia
  - Macchinina di Tappi

- Dopo Missione 2:
  - Mangiatoia Uccellini
  - Robot di Cartone

- Dopo Missione 3:
  - Corona EcoHero
  - Bruco Colorato
  - Castello di Cartone

- Dopo Missione 4:
  - Chitarra di Scatola
  - Salvadanaio Maialino
  - Mega Eco Kit Finale

A fine quarta missione la collezione Fabbricone risulta completa.

### Comportamento UI
- I lavoretti bloccati mostrano silhouette/lucchetto.
- I lavoretti sbloccati sono cliccabili.
- I lavoretti appena ottenuti mostrano badge “Nuovo!”.
- I lavoretti completati mostrano badge “Creato ✓”.
- Al superamento delle missioni appare il popup reward con i nuovi lavoretti sbloccati.

## Note tecniche
Le funzioni di progressione sono state centralizzate in:
- `craftUnlockCountForDone(done)`
- `unlockedCraftCount()`
- `unlockedCraftsForLevel(levelIndex)`
- `renderFactory()`
- `openCraft(i)`

Il resto delle funzionalità V6.1 resta invariato:
- privacy all’avvio;
- disclaimer Recycle Card;
- guest mode;
- diploma;
- missione segreta nascosta fino al completamento della quarta missione.
