# Aletsch Wandelen

Winterwandelen in de Aletsch Arena voor wie rustig aan wil doen. Grote letters, vier knoppen: **Wandelen**, **Trein & lift**, **Ik ben moe** en **SOS**.

App: https://moison91.github.io/Aletsch-wandelen/

Open de link in Safari, tik op het vierkantje met de pijl omhoog en kies “Zet op beginscherm”. Op Android: open de link in Chrome, tik op de drie puntjes en kies “Toevoegen aan startscherm” of “App installeren”. Open de app daar één keer op wifi. Daarna werken de paden, de kaart en “Ik ben moe” ook zonder bereik.

## Wat de app wel en niet weet

- Alleen officiële winterwandelpaden. Waar een pad een piste raakt of kruist, waarschuwt de app.
- Open of dicht komt uit het statusbericht van de Aletsch Arena. Dat noemt maar zeven trajecten. Van de rest zegt de app eerlijk “niet bekend”. Een melding ouder dan vier uur telt niet meer mee.
- Alleen liften waar je te voet in mag, met de laatste rit volgens de dienstregeling van winter 2026/27. Na 3 april 2027 toont de app geen laatste rit meer.
- Borden en mensen ter plaatse gaan altijd voor.

## Bronnen

Winterwandelpaden: ASTRA, SchweizMobil en kanton Wallis via geo.admin.ch (31-10-2026, zonder garantie). Bankjes, wc’s, eten, liften en pistes: © OpenStreetMap-bijdragers (ODbL). Kaart: swisstopo. Hoogte: Mapzen terrain tiles. Status van paden en liften: aletscharena.ch, met LiftRadar als reserve. Treinen: transport.opendata.ch. Weer: Open-Meteo en MeteoSchweiz.

## Onderhoud

- `docs/` is de hele app, zonder bouwstap. Verhoog `VERSIE` in `docs/sw.js` bij elke wijziging.
- `node tools/gegevens.js` haalt paden, liften en plekken opnieuw op.
- `.github/workflows/status.yml` haalt in de winter elk half uur de padstatus op en zet die op de tak `status`. Lukt dat niet, dan zegt de app “niet bekend”.
- Tests: `TZ=Europe/Zurich node --test test/core.test.js`.
- Deze app deelt het webadres met de ski-app Aletsch Kompas. Namen voor opslag en offline-bestanden beginnen hier altijd met `wandel-`.

## Wandelen met de trein (R42 en R43) en in het dal

`node tools/treinpaden.js` maakt `docs/data/trein.json`, daarna `node tools/straten.js` voor de straten rond de stations. Hoogtes: `python3 tools/hoogte-trein.py` (vakken in `tools/vakken.json`).

- **Goms** en **Täsch**: de officiële route wijst aan welke wegen het zijn, de lijn zelf komt uit OpenStreetMap. Wijkt die ergens meer dan 75 m af, dan stopt het script. Paden die niet passen staan als link in de app.
- **Andermatt**: ASTRA/SchweizMobil.
- **Dal bij Fiesch**: paden 302 en 304 van de officiële winterkaart, lijn uit OpenStreetMap.
- Open of dicht is alleen bekend voor Täsch (Zermatt Tourismus). Voor Goms, Andermatt en het dal zegt de app eerlijk dat het niet bekend is.
- Rundweg Zermatt (835) ontbreekt bewust: ruim 400 m loopt over een straat waar ook skiërs afdalen.

**Google Maps**: knoppen met gewone links (geen sleutel, geen kosten) voor de treinreis en de gewone weg in het dal. Alleen naar stations en plekken onder 1600 m, want Google kent de pistes niet. Het huis gaat nooit mee in een link.

## Opzet van de schermen

Steeds één vraag met een paar grote antwoorden. Begin: één voorstel (`C.voorstel`: open gemeld, niet zwaar, hoogstens 200 m piste, lift rijdt, ruim op tijd) en drie knoppen. Na "Deze wandeling doen we" loopt `dagscherm()` de stappen af (`stappen(t)`: station, trein, lift, pad, terug, huis). Keuze en stap staan in `wandel:dag` op de telefoon, tot het eind van de dag. Waarschuwingen (piste, dicht, te laat) staan in `letop()` en blijven altijd zichtbaar.

**Kaart in het dorp**: vanaf zoom 14 tekenen we eigen straten met namen (`straten.json`, werkt zonder bereik), vanaf zoom 15 ligt daar de scherpe winterkaart van swisstopo op. De blauwe stippellijn is de weg over straat naar het begin van een pad (`aanloop()`, onderweg `naarBegin()`).

**Huis instellen**: in de app (`huisKeuze()`) met een adres (swisstopo SearchServer), een tik op de kaart of de eigen plek. Alleen in `localStorage`. Een link met `#thuis=lat,lon` telt één keer.

**Op tijd weg en terug**: `vertrekAdvies()` rekent uit hoe laat je de deur uit moet, `laatste()` haalt de laatste trein of bus terug van vandaag op (transport.opendata.ch). Die telt mee in `eindtijd()`, die naar beneden afrondt op een kwartier. De eerste keer vraagt `welkom()` naar huis, plek en voorlezen.

**Vertrektijden**: `ritUitleg()` toont per trein of bus het nummer, de eindbestemming, het spoor of de halte en de overstap. Geeft de dienstregeling geen spoor, dan staat dat er eerlijk bij.

**Schermen kort houden**: details staan in uitklapstukken (`klap()`), die hun inhoud pas maken als je ze opent. `waakGps()` start de gps opnieuw als er tijdens het lopen geen nieuwe plek komt. Na een update ververst de app zichzelf (`vernieuw()`), nooit tijdens een wandeling.
