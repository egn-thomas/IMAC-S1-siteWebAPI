# Atlas des pays

Site multipages (HTML/CSS/JS natif) basé sur des données pays publiques sans clé API.

## Lancer en local

`fetch` et les modules JS ne marchent pas en `file://`. Depuis ce dossier :

    python3 -m http.server 8000

puis ouvrir http://localhost:8000

## Structure

- `index.html` : carte SVG cliquable + recherche (`js/map.js`)
- `countries.html` : liste, recherche, filtre (`js/countries.js`)
- `country.html?code=FR` : fiche pays, voisins, dataviz (`js/country.js`, `js/dataviz.js`)
- `js/api.js` : chargement et normalisation des données · `js/utils.js` : petites fonctions partagées
- `assets/world.svg` : carte (placeholder à remplacer ; id des path = code ISO alpha-2 = champ `cca2`)

## Sources

- Données pays : https://github.com/mledoze/countries
- Population : https://data.worldbank.org/indicator/SP.POP.TOTL
- Drapeaux : https://flagcdn.com
- Carte SVG : https://upload.wikimedia.org/wikipedia/commons/4/46/World_map_with_nations.svg?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=original

## Reste à faire

- [ ] Remplacer `assets/world.svg` par une vraie carte (noter la source/licence ici)
- [ ] `filterCountries()` et tri dans `countries.js`
- [ ] Compléter `renderInfos`, choisir les données de `renderChart`, faire `renderShape`
- [ ] Responsive (desktop + mobile), accessibilité, tests au clavier
- [ ] Rapport PDF (5 pages max) : noter ses choix techniques au fil de l'eau
