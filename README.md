# Prototipo scouting calcistico per Linux

Prototipo locale senza dipendenze esterne, basato su HTML, CSS, JavaScript e Python standard library.

## Avvio

```bash
./avvia.sh
```

Oppure:

```bash
python3 -m http.server 8000
```

Apri poi il browser su `http://localhost:8000`.

## Funzionalità incluse nel prototipo

- Salvataggio della partita con squadra di casa, squadra fuori e data.
- Caricamento di un video locale nel player HTML5.
- Pulsanti di salto di 5 e 10 secondi.
- Timeline con slider e marker degli eventi.
- Pulsantiera sotto la timeline con faretto dall’alto, linee e linee di reparto.
- Tag manuali dalla pulsantiera.
- Tagli video manuali con inizio e fine, salvati come metadati nell’elenco.
- Campetto con formazione di entrambe le squadre, palline, nomi e numeri di maglia.
- Comando Linea di reparto per connettere i giocatori cliccandoli sul campetto.
- Report stampabile/PDF con partita, eventi, tagli e formazioni.

## Limiti tecnici del prototipo

- Il tracking automatico dei giocatori non è implementato.
- Il tagging automatico degli eventi non è implementato: i tag sono inseribili manualmente.
- Il taglio automatico delle fasi difensive/offensive non è implementato.
- L’esportazione dei clip in MP4 non è implementata: i tagli manuali sono salvati come metadati.
- Le formazioni sono inserite manualmente; la ricerca automatica richiede una fonte dati.

Per le funzionalità automatiche complete serviranno dati evento/tracking, modelli di analisi e, per il taglio MP4, un programma come FFmpeg.
