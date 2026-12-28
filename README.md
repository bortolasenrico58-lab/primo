# Prototipo scouting calcistico per Linux

Prototipo locale con HTML, CSS, JavaScript e un piccolo backend Python. Per il taglio MP4 serve **FFmpeg** installato sul computer.

## Avvio

```bash
./avvia.sh
```

Su Windows, dal terminale di VSCode:

```bash
py server.py
```

Se `py` non funziona:

```bash
python server.py
```

Apri poi il browser su `http://127.0.0.1:8000`.

## Funzionalità incluse nel prototipo

- Salvataggio della partita con squadra di casa, squadra fuori e data.
- Caricamento di un video locale nel player HTML5 e upload al backend locale.
- Pulsanti di salto di 5 e 10 secondi.
- Timeline con slider e marker degli eventi.
- Tag manuali dalla pulsantiera.
- Tagli video manuali con inizio e fine: il backend usa FFmpeg per creare il clip MP4 e salvarlo sul desktop.
- Campetto con formazione di entrambe le squadre, palline, nomi e numeri di maglia.
- Comando Linea di reparto per connettere i giocatori cliccandoli sul campetto.
- Report stampabile/PDF con partita, eventi, tagli e formazioni.

## Limiti tecnici del prototipo

- Il tracking automatico dei giocatori non è implementato.
- Il tagging automatico degli eventi non è implementato: i tag sono inseribili manualmente.
- Il taglio automatico delle fasi difensive/offensive non è implementato.
- Le formazioni sono inserite manualmente; la ricerca automatica richiede una fonte dati.

Per le funzionalità automatiche complete serviranno dati evento/tracking, modelli di analisi e una fonte dati affidabile.
