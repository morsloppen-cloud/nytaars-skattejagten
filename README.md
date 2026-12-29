# Nytårsjagten 2026

GPS-skattejagt nytårsaften for fire børn og deres voksne, på dansk og engelsk. Seks poster, seks bogstaver
og én skat. Ruten er ca. 1,5 km: ned til broen ved Bølling Sø, gennem skoven og hjem ad Ellevej.
Regn med ca. 40-45 minutter med børn i roligt tempo.

Appen er en ren statisk hjemmeside: ingen server, intet login, og GPS-positionen forlader aldrig telefonen.
Den kan installeres på telefonen og virker uden internet, når den har været åbnet én gang.

## Læg den på nettet

GPS og installation kræver **https**. Med GitHub Pages:

1. Opret et tomt repository, fx `nytaarsjagt`, på din GitHub-konto.
2. Kør i denne mappe:
   ```
   git init -b main
   git add .
   git commit -m "Nytårsjagten 2026"
   git remote add origin https://github.com/<konto>/nytaarsjagt.git
   git push -u origin main
   ```
3. På GitHub: **Settings → Pages → Deploy from a branch → main / (root)**.
4. Efter et par minutter ligger den på `https://<konto>.github.io/nytaarsjagt/`.

Siden er offentlig for alle, der kender adressen, og kortet viser startstedet. Slet repoet bagefter, hvis du vil.

Prøv den først på computeren: dobbeltklik på `Start.cmd`, og åbn http://localhost:4174.

## Før nytårsaften

- **Gå ruten i dagslys.** Stien i skovens lysning (post 3-5) er set på luftfoto og findes ikke på OpenStreetMap.
  Er den ikke god at gå på, så flyt posterne: **Menu → Voksenværktøj → Flyt posterne**.
- **Gem skatten** ved ★ på kortet, eller flyt ★. Skriv den sidste ledetråd i Voksenværktøj.
- **Flere telefoner:** brug **Del opsætningen** bagefter, så alle får de samme poster. I en installeret
  app indsættes linket under **Følg en anden telefon**.
- **Installér** på telefonen, og start jagten fra ikonet. På iPhone har Safari og det installerede ikon hver deres
  hukommelse, så lav opsætningen i den installerede app.
- Oplad telefonen, og tag en powerbank med. Skærmen skal være tændt, for at GPS'en virker.
  På iPhone med iOS ældre end 18.4: sæt Autolås til “Aldrig” under jagten.
- Slå **Præcis placering** til for siden/appen i telefonens indstillinger.

## Voksenværktøj

**Menu → Voksenværktøj**, svar på 17 × 3 (51). Her kan du åbne en post, springe en opgave over, skifte post, flytte
poster, ændre afstanden, der åbner en post, og starte forfra. **Prøvetur (uden GPS)** lader dig spille hele jagten i
sofaen: tryk på kortet for at gå. Husk at stoppe prøveturen og vælge **Start forfra** bagefter.

Driller GPS'en under træerne, kommer knappen “Vi står her, men posten åbner ikke” frem efter 40 sekunder tæt på posten.

Koder til at følge en anden telefon, efter post 1-6: 2412, 7038, 5519, 8264, 3907, 6183. Kodelås ved post 4: 8376.
Det sidste ord: TIVOLI.

## Ret i jagten

- Spørgsmål og tekster: `js/content.js`. Kilder til fakta fra 2026: `docs/SOURCES.md`.
- Rute og GPS-punkter: `js/route.js`. Kortet tegnes af `tools/build-map.mjs`.
- Hæv altid nummeret i `CACHE` øverst i `sw.js`, når noget er ændret. Ellers viser installerede telefoner den gamle udgave.
  Åbn derefter appen med internet på hver telefon, inden jagten starter.
- `npm test` kontrollerer rute, spillets gang, indhold på begge sprog og offlinefilerne.

Kortdata © OpenStreetMap contributors (ODbL). Skrifttyper: Shrikhand og Figtree (SIL Open Font License).
