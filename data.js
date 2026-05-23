window.ECO_LEVELS = [
  {
    id:1,map:[29,55],pin:[42,49],icon:'🌿',title:'Aula del Riciclo',place:'aula',
    goal:'Prima missione: aiuta la classe a usare i 3 bidoni dell’aula.',
    background:'classroom.png',time:90,bins:['carta','multipack','secco'],
    cast:[
      {hero:'ricicloman.png',key:'ricicloman',name:'Ricicloman',role:'Guida: ti dà la regola giusta.',line:'Partiamo dalle basi: osserva bene il rifiuto e scegli il bidone giusto!'},
      {hero:'ecobubble.png',key:'ecobubble',name:'EcoBubble',role:'Aiutante: incoraggia e pulisce.',line:'Io tengo pulita l’aula: ogni scelta corretta fa respirare meglio la scuola.'},
      {hero:'mrwaste.png',key:'mrwaste',name:'Mr Waste',role:'Disturbatore: prova a confonderti.',line:'Vediamo se vi confondo… non tutto quello che sembra carta va nella carta!'}
    ],
    items:[
      {file:'foglio_pulito.png',type:'carta',name:'Foglio pulito'},
      {file:'cartoncino_snack_pulito.png',type:'carta',name:'Cartoncino snack pulito'},
      {file:'bottiglietta_plastica.png',type:'multipack',name:'Bottiglietta di plastica'},
      {file:'tetra_pak_succo.png',type:'multipack',name:'Tetra Pak succo'},
      {file:'scontrino.png',type:'secco',name:'Scontrino'},
      {file:'spazzolino.png',type:'secco',name:'Spazzolino'}
    ]
  },
  {
    id:2,map:[56,66],pin:[50,58],icon:'🏛️',title:'Cortile della Scuola',place:'cortile',
    goal:'Seconda missione: nel cortile arrivano 4 bidoni e più attenzione.',
    background:'courtyard.png',time:95,bins:['carta','multipack','umido','secco'],
    cast:[
      {hero:'ecobubble.png',key:'ecobubble',name:'EcoBubble',role:'Aiutante: incoraggia e pulisce.',line:'Nel cortile troviamo merende, foglie e piccoli rifiuti: facciamolo tornare splendente!'},
      {hero:'ricicloman.png',key:'ricicloman',name:'Ricicloman',role:'Guida: ti dà la regola giusta.',line:'Qui entra in gioco l’umido. Ricorda: gli scarti naturali hanno una nuova vita.'},
      {hero:'mrwaste.png',key:'mrwaste',name:'Mr Waste',role:'Disturbatore: prova a confonderti.',line:'Mmm… magari una buccia può finire nel secco? No? Peccato!'}
    ],
    items:[
      {file:'giornale.png',type:'carta',name:'Giornale'},
      {file:'biglietto_bus.png',type:'carta',name:'Biglietto bus'},
      {file:'lattina_bibita.png',type:'multipack',name:'Lattina bibita'},
      {file:'bicchiere_di_plastica.png',type:'multipack',name:'Bicchiere di plastica'},
      {file:'buccia_banana.png',type:'umido',name:'Buccia di banana'},
      {file:'torsolo_mela.png',type:'umido',name:'Torsolo di mela'},
      {file:'carta_forno.png',type:'secco',name:'Carta forno'}
    ]
  },
  {
    id:3,map:[79,38],pin:[76,55],icon:'🐿️',title:'Parco EcoHeroes',place:'parco',
    goal:'Terza missione: nel parco ci sono 5 bidoni e rifiuti più vari.',
    background:'ecopark.png',time:105,bins:['carta','multipack','umido','vetro','secco'],
    cast:[
      {hero:'ricicloman.png',key:'ricicloman',name:'Ricicloman',role:'Guida: ti dà la regola giusta.',line:'Missione parco: con 5 bidoni serve precisione da vero EcoHero!'},
      {hero:'ecobubble.png',key:'ecobubble',name:'EcoBubble',role:'Aiutante: incoraggia e pulisce.',line:'Ogni rifiuto al posto giusto protegge alberi, fiori e animaletti.'},
      {hero:'mrwaste.png',key:'mrwaste',name:'Mr Waste',role:'Disturbatore: prova a confonderti.',line:'Il vetro è facile… oppure no? Attenti alle trappole!'}
    ],
    items:[
      {file:'carta_regalo.png',type:'multipack',name:'Carta regalo'},
      {file:'tetra_pak_latte.png',type:'multipack',name:'Tetra Pak latte'},
      {file:'fondo_di_caffe.png',type:'umido',name:'Fondo di caffè'},
      {file:'tappo_in_sughero.png',type:'umido',name:'Tappo in sughero'},
      {file:'bottiglia_vetro_vuota.png',type:'vetro',name:'Bottiglia di vetro vuota'},
      {file:'posata_di_plastica.png',type:'secco',name:'Posata di plastica'},
      {file:'capsula_caffe.png',type:'secco',name:'Capsula caffè'},
      {file:'pennarello.png',type:'secco',name:'Pennarello scarico'}
    ]
  },
  {
    id:4,map:[38,15],pin:[52,18],icon:'🏙️',title:'Città e Piattaforma Ecologica',place:'citta',
    goal:'Missione finale: 5 bidoni più area piattaforma ecologica per i rifiuti speciali.',
    background:'ecocity.png',time:120,bins:['carta','multipack','umido','vetro','secco','piattaforma'],
    cast:[
      {hero:'ricicloman.png',key:'ricicloman',name:'Ricicloman',role:'Guida: ti dà la regola giusta.',line:'In città alcuni oggetti non vanno nei bidoni: portali alla piattaforma ecologica.'},
      {hero:'ecobubble.png',key:'ecobubble',name:'EcoBubble',role:'Aiutante: incoraggia e pulisce.',line:'La città respira meglio quando anche i rifiuti difficili sono gestiti bene.'},
      {hero:'mrwaste.png',key:'mrwaste',name:'Mr Waste',role:'Disturbatore: prova a confonderti.',line:'Io adoro i rifiuti speciali abbandonati… ma oggi non me lo permetterete!'}
    ],
    items:[
      {file:'cartone_pizza_senza_avanzi.png',type:'carta',name:'Cartone pizza senza avanzi'},
      {file:'lattina.png',type:'multipack',name:'Lattina'},
      {file:'buccia_mela.png',type:'umido',name:'Buccia di mela'},
      {file:'bottiglia_vetro_vuota.png',type:'vetro',name:'Bottiglia di vetro'},
      {file:'tovagliolo_bianco_sporco.png',type:'umido',name:'Tovagliolo bianco sporco'},
      {file:'olio_esausto.png',type:'piattaforma',name:'Olio esausto'},
      {file:'barattolo_vernice_solvente.png',type:'piattaforma',name:'Barattolo vernice/solvente'},
      {file:'pentola_rotta.png',type:'piattaforma',name:'Pentola rotta'},
      {file:'lampadina.png',type:'piattaforma',name:'Lampadina'},
      {file:'asse_di_legno.png',type:'piattaforma',name:'Asse di legno'}
    ]
  }

];
window.ECO_CRAFTS = [
  {
    "file": "Gufo di Cartone.png",
    "title": "Gufo di Cartone",
    "difficulty": "Facile",
    "unlockAfter": 0,
    "materials": [
      "Rotolo di carta o cartoncino recuperato",
      "Ritagli di carta colorata",
      "Colla stick",
      "Pennarelli",
      "Forbici con adulto"
    ],
    "steps": [
      "Prepara il corpo del gufo con cartoncino o rotolo pulito.",
      "Ritaglia ali e occhi dai ritagli di carta.",
      "Incolla le parti e disegna becco e piume.",
      "Dai un nome al tuo guardiano del riciclo."
    ]
  },
  {
    "file": "Fiore Riciclato.png",
    "title": "Fiore Riciclato",
    "difficulty": "Facile",
    "unlockAfter": 0,
    "materials": [
      "Cartoncino recuperato",
      "Tappi o bottoni",
      "Cannuccia o stecchino",
      "Colla",
      "Colori"
    ],
    "steps": [
      "Disegna e ritaglia i petali su cartoncino recuperato.",
      "Incolla al centro un tappo o un bottone.",
      "Fissa il fiore a uno stecchino o una cannuccia.",
      "Crea un piccolo mazzo EcoHeroes."
    ]
  },
  {
    "file": "Bruco Colorato.png",
    "title": "Bruco Colorato",
    "difficulty": "Facile",
    "unlockAfter": 0,
    "materials": [
      "Cartone delle uova",
      "Tempere o pennarelli",
      "Ritagli di carta",
      "Colla",
      "Forbici con adulto"
    ],
    "steps": [
      "Ritaglia una fila del cartone delle uova.",
      "Colora ogni parte con colori diversi.",
      "Aggiungi occhi, sorriso e antenne.",
      "Racconta quale rifiuto aiuta a riciclare il tuo bruco."
    ]
  },
  {
    "file": "Polpo di Mare.png",
    "title": "Polpo di Mare",
    "difficulty": "Facile",
    "unlockAfter": 1,
    "materials": [
      "Bicchiere di carta o rotolo pulito",
      "Ritagli di carta",
      "Pennarelli",
      "Colla",
      "Forbici con adulto"
    ],
    "steps": [
      "Usa il contenitore come testa del polpo.",
      "Ritaglia strisce di carta per i tentacoli.",
      "Incolla i tentacoli nella parte bassa.",
      "Disegna occhi e sorriso e inventa il suo mare pulito."
    ]
  },
  {
    "file": "Razzo Spaziale.png",
    "title": "Razzo Spaziale",
    "difficulty": "Media",
    "unlockAfter": 1,
    "materials": [
      "Bottiglia o rotolo pulito",
      "Cartoncino",
      "Tappi",
      "Nastro carta",
      "Colori"
    ],
    "steps": [
      "Usa bottiglia o rotolo come corpo del razzo.",
      "Crea punta e alette con cartoncino.",
      "Aggiungi tappi come oblò.",
      "Decora il razzo e lancialo in una missione salva-pianeta."
    ]
  },
  {
    "file": "Macchinina Riciclata.png",
    "title": "Macchinina Riciclata",
    "difficulty": "Media",
    "unlockAfter": 2,
    "materials": [
      "Scatolina pulita",
      "4 tappi",
      "Cannucce o stecchini",
      "Colla",
      "Pennarelli"
    ],
    "steps": [
      "Prepara la scatolina come carrozzeria.",
      "Fissa gli assi con cannucce o stecchini.",
      "Aggiungi i tappi come ruote.",
      "Personalizza la macchinina con colori e numero gara."
    ]
  },
  {
    "file": "Salvadanaio Maialino.png",
    "title": "Salvadanaio Maialino",
    "difficulty": "Media",
    "unlockAfter": 2,
    "materials": [
      "Bottiglia o barattolo pulito",
      "Tappi",
      "Cartoncino",
      "Colla",
      "Colori"
    ],
    "steps": [
      "Usa il contenitore come corpo del maialino.",
      "Aggiungi tappi come zampe.",
      "Disegna muso, orecchie e coda.",
      "Con un adulto apri una fessura per le monetine."
    ]
  },
  {
    "file": "Robot Riciclone.png",
    "title": "Robot Riciclone",
    "difficulty": "Media",
    "unlockAfter": 3,
    "materials": [
      "Scatole piccole",
      "Tappi",
      "Carta stagnola pulita",
      "Colla",
      "Pennarelli"
    ],
    "steps": [
      "Scegli una scatola per il corpo del robot.",
      "Aggiungi tappi come bottoni e occhi.",
      "Crea braccia e gambe con cartone.",
      "Inventagli una missione per aiutare la raccolta differenziata."
    ]
  },
  {
    "file": "Acchiappasogni.png",
    "title": "Acchiappasogni",
    "difficulty": "Media",
    "unlockAfter": 3,
    "materials": [
      "Cartoncino o cerchio recuperato",
      "Fili o lana avanzata",
      "Ritagli di carta",
      "Colla",
      "Forbici con adulto"
    ],
    "steps": [
      "Crea un cerchio con cartoncino robusto.",
      "Intreccia fili o lana al centro.",
      "Aggiungi pendenti con ritagli di carta.",
      "Appendilo come promessa di sogni più green."
    ]
  },
  {
    "file": "Castello di Cartone.png",
    "title": "Castello di Cartone",
    "difficulty": "Avanzata",
    "unlockAfter": 3,
    "materials": [
      "Scatole di cartone",
      "Rotoli di carta",
      "Colla",
      "Colori",
      "Ritagli"
    ],
    "steps": [
      "Usa una scatola come base del castello.",
      "Aggiungi torri con rotoli di carta.",
      "Disegna porte, finestre e bandiere.",
      "Trasformalo nella fortezza anti-spreco degli EcoHeroes."
    ]
  },
  {
    "file": "Chitarra di Scatola.png",
    "title": "Chitarra di Scatola",
    "difficulty": "Avanzata",
    "unlockAfter": 4,
    "materials": [
      "Scatola di cartone",
      "Elastici robusti",
      "Rotolo di carta",
      "Colla",
      "Colori"
    ],
    "steps": [
      "Crea il corpo della chitarra con la scatola.",
      "Fissa il rotolo come manico.",
      "Aggiungi elastici come corde.",
      "Decora e organizza un concerto EcoHeroes."
    ]
  },
  {
    "file": "Corona EcoHero.png",
    "title": "Corona EcoHero",
    "difficulty": "Speciale",
    "unlockAfter": 4,
    "special": true,
    "materials": [
      "Cartoncino recuperato",
      "Forbici con adulto",
      "Colla",
      "Colori",
      "Ritagli di carta"
    ],
    "steps": [
      "Disegna la sagoma della corona.",
      "Ritaglia con l’aiuto di un adulto.",
      "Decora con foglie, stelle e simboli del riciclo.",
      "Indossala dopo aver completato le missioni EcoHeroes."
    ]
  }
];
window.REAL_MISSIONS = [
 'Porta a scuola un oggetto riutilizzabile invece di usa e getta',
 'Fai la raccolta carta corretta per una settimana',
 'Aiuta in famiglia a separare plastica/metalli',
 'Raccogli un piccolo rifiuto nel cortile o nel parco con un adulto',
 'Crea un lavoretto con materiale riciclato',
 'Spiega a un amico un errore comune della raccolta differenziata'
];
