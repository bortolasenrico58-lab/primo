# Requisiti del programma di scouting calcistico

## Obiettivo e piattaforma

Applicazione desktop per **Linux** per lo scouting calcistico, con importazione dei video delle partite, taglio dei clip, annotazioni grafiche, tracking dei giocatori e report statistici.

## Interfaccia e layout

- Video grande e ben visibile al centro per vedere tutta la partita.
- Sotto il video: i tagli video effettuati manualmente dall’utente.
- Accanto al video: pulsanti per saltare di **5 secondi** e **10 secondi**.
- Sotto questi pulsanti: **Fase di possesso**, **Fase di non possesso**, **Squadra in casa**, **Squadra fuori**.
- Dal lato opposto: pulsantiere fornite dall’utente.
- Pannello laterale con pulsanti per aprire report e statistiche separati.
- In basso: campetto per inserire **squadra di casa, squadra fuori e data della partita**.

## Annotazioni video

- Frecce.
- Linee tratteggiate.
- Cerchi per evidenziare un singolo giocatore.
- Targhette con il nome del giocatore direttamente sul campo.
- Faretti per illuminare i giocatori, anche dall’alto.
- Faretto che segue il giocatore fissato per **3 secondi**.
- Linee per collegare i reparti: **Difesa, Centrocampo, Attacco**.
- Comando **Linea di reparto** unico per tutti i reparti: clic su un giocatore per mostrare un cercolino, clic su un altro giocatore per creare la linea che li collega; possibilità di collegare 3 o 4 giocatori.

## Taglio video

- Strumento forbici manuale con **Inizio taglio** e **Fine taglio**.
- Salvataggio automatico del clip manuale in formato **MP4** sul desktop del PC.
- Pulsante **Fase difensiva**: con un solo clic, mentre l’utente guarda la partita, il programma taglia automaticamente tutti i clip di **non possesso** della squadra scelta.
- Pulsante **Fase offensiva**: stesso procedimento per le azioni con palla.
- Funzionamento per **entrambe le squadre**, con scelta della squadra da parte dell’utente.
- Salvataggio automatico dei clip generati automaticamente nelle cartelle.
- Gli altri eventi e tag non generano video: finiscono nel report finale.

## Pulsantiera automatica

- Pulsanti compatti, con solo nome e tag.
- Funzionamento automatico: il programma cerca e tagga gli eventi senza intervento manuale.
- Tag richiesti:
  - tiro in porta;
  - gol;
  - passaggi chiave;
  - palla intercettata;
  - pressione contro pressing;
  - angolo difensivo;
  - punizioni laterali;
  - parata;
  - duello vinto;
  - dribbling vinto;
  - palla recuperata;
  - tackle;
  - angolo offensivo;
  - cross;
  - intervento difensivo;
  - errore;
  - palla persa.

## Formazioni

- Inserimento di **squadra di casa, squadra fuori e data** con giorno, mese e anno.
- Ricerca automatica delle **formazioni e degli undici titolari**.
- Visualizzazione su campetto con palline, nomi dei giocatori e numeri di maglia per entrambe le squadre.

## Report e metriche

- Report automatici di partita per gli eventi e le metriche supportate.
- Report di fine partita.
- Report stampabili/PDF per **squadra** e **singolo giocatore**.
- Report di scouting individuale per presentare le caratteristiche del giocatore a un direttore.
- Tabella automatica in fondo con tutti gli eventi e i clip generati.
- Report finale stampabile/cartaceo.
- Metriche richieste:
  - xG;
  - IPO/metodo Viscidi;
  - PPDA;
  - passaggi chiave;
  - possesso palla;
  - palle conquistate in metà campo offensiva e difensiva;
  - tackle vinti e relativo autore;
  - tiri in porta;
  - duelli vinti e persi;
  - palle recuperate/rubate;
  - parate del portiere;
  - distanza percorsa in ogni partita, quando disponibili dati tracking.

## Classifiche e dati

- Classifiche per squadra e giocatore, in particolare **tackle**, anche per la Serie A.
- Filtri per competizioni, partite, squadre, giocatori e ruoli.
- Dati Serie A, Serie B, Lega Pro e Serie D, se disponibili da fonti autorizzate.

## Riferimenti funzionali

- **SICS Atlas**: tag automatici, filtri per possesso, scaricamento clip, telestration, note vocali AI, pass network/matrix, shot map con xG, touch map, azioni difensive, box entries, momentum, confronti e normalizzazioni.
- **Wyscout**: report per competizioni, partite, squadre e giocatori; classifiche; metriche per ruolo; PDF; ricerca avanzata; export Excel; video collegati.
- **Metrica Smart Tagging**: tagging automatico basato su AI e Automated Tracking Data.
- **Opta/Stats Perform**: definizioni degli eventi e metriche per duelli, tackle, PPDA e xG.

## Nota tecnica

Per metriche come xG, PPDA e tag automatici completi servono dati evento/tracking o integrazione con fonti esterne; non tutto è calcolabile dal solo video.
