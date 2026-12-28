# Prototipo C++ per scouting calcistico

Prototipo C++17 con CMake. Il programma legge una partita da un file di testo e genera un report HTML con formazione, eventi e tagli manuali.

## Build

```bash
cmake -S . -B build
cmake --build build
```

## Esecuzione su Linux

```bash
./build/scouting_cpp samples/partita_esempio.txt
```

Apri poi `report.html` nel browser.

## Esecuzione su Windows

```bash
cmake -S . -B build
cmake --build build --config Release
```

Esegui l’eseguibile generato nella cartella `build`, passando il file `samples/partita_esempio.txt` come argomento.

## Limiti del prototipo

- Non include player video o tracking automatico.
- Non genera clip MP4.
- Le formazioni e gli eventi sono letti da un file di testo.
- Il report HTML include campetti SVG con palline, nomi e numeri di maglia.
