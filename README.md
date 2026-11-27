# Proiect Rețele neuronale 2026–2027

**Student:** STANCIU Maria-Emilia · **Grupa:** 633AB
**Repository:** FIIR-RN2026/633ab-stanciu-maria-emilia

<!-- RN:INCEPUT reguli -->
> Acest fișier se completează pe parcursul proiectului. La fiecare pas, cadrele didactice adaugă mai jos o secțiune nouă, cu câmpurile de completat.
>
> - Completați doar câmpurile indicate, în afara blocurilor marcate cu `RN:`.
> - Nu modificați și nu ștergeți rândurile care încep cu `<!-- RN:`.
> - Înainte de a lucra local, actualizați repository-ul (`git pull`).
<!-- RN:SFARSIT reguli -->

## P1 · Propunerea de proiect
<!-- RN:INCEPUT P1 -->
> Fișa P1 se completează și se încarcă în `docs/`, cu același conținut ca în Moodle. Instrucțiunile sunt în Moodle, la activitatea *P1 · Propunerea de proiect*.
<!-- RN:SFARSIT P1 -->

**Titlul provizoriu al proiectului:** Recunoașterea condițiilor meteo din camera de șantier (ploaie, ceață, ninsoare, senin), pentru decizia de lucru la înălțime

**Nevoia, pe scurt (1–2 propoziții):** Pe șantier, decizia de a opri sau de a continua lucrul la înălțime se ia astăzi din aprecierea vizuală a unei singure persoane, fără istoric și fără consecvență. Un sistem care clasifică automat vremea din imaginile camerei oferă o bază obiectivă și un jurnal care justifică decizia în fața unui control.

**Fișa P1 (versiunea curentă):** [docs/RN_P1_Stanciu_Maria.md](docs/RN_P1_Stanciu_Maria.md)

<!-- RN:SECTIUNI-NOI -->

## Cum se reia experimentul

```
python src/ruleaza_tot.py
```

Reface tot lanțul: manifestul, separarea, reperele S0 și S1, diagnosticul de la P4 și evaluarea pe validarea nouă. Nu reantrenează rețeaua, ci folosește modelul păstrat în `models/retea.pt` — rezultatele din fișa P4 sunt despre acel model. Pentru lanțul complet, inclusiv antrenarea:

```
python src/ruleaza_tot.py --cu-antrenare
```

**Pachete necesare**

```
pip install pillow numpy matplotlib
pip install torch --index-url https://download.pytorch.org/whl/cpu
```

**Datele nu sunt în repository.** Imaginile publice aparțin autorilor seturilor, iar fotografiile proprii conțin uneori mașini cu numere de înmatriculare lizibile sau trecători. În repository urc doar manifestul, separarea, programele, rezultatele și câteva exemple. Pentru a rula lanțul, `data/pilot/` se reconstituie astfel:

```
data/pilot/
├── public/
│   ├── kaggle/{ploaie,ceata,ninsoare}/      Weather Image Recognition (Kaggle)
│   └── mendeley/senin/                      Multi-class Weather Dataset (Mendeley)
└── propriu/
    └── <loc>_<AAAA-LL-ZZ>/<clasa>/          fotografii proprii, un folder pe loc
```

Numele folderului din `propriu/` este important: partea dinaintea datei devine **grupul** folosit la separare, iar data este citită de acolo atunci când fotografia nu mai are metadate EXIF.

**Ce produce rularea**

| Fișier | Conținut |
|---|---|
| `data/pilot/manifest.csv` | câte un rând pe imagine: sursa, grupul, momentul, răspunsul corect |
| `data/split.csv` | setul fiecărui exemplu: antrenare, validare sau test |
| `results/p3.json`, `results/p4.json` | rezultatele pe validare, scrise de cod |
| `results/predictii_validare.csv` | ce a prezis fiecare soluție pentru fiecare imagine de validare |
| `results/*.png` | curbele de antrenare și matricele de confuzie |
| `models/retea.pt` | parametrii rețelei antrenate |

**Surse de date**

- Weather Image Recognition, Jehan Bhathena, Kaggle — https://www.kaggle.com/datasets/jehanbhathena/weather-dataset
- Multi-class Weather Dataset for Image Classification, Mendeley Data, 2018, licență CC BY 4.0 — https://data.mendeley.com/datasets/4drtyfjtfy/1
