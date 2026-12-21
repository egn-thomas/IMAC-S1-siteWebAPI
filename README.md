# Atlas des pays

Site multipages (HTML/CSS/JS natif) basé sur des données pays publiques sans clé API.

## Lancer en local

`fetch` et les modules JS ne marchent pas en `file://`. Depuis ce dossier :

    python3 -m http.server 8000

puis ouvrir http://localhost:8000

## Structure

- `index.html` : carte SVG cliquable (`js/map.js`)
- `countries.html` : liste, recherche et filtre (`js/countries.js`)
- `country.html?code=FR` : fiche pays et pays voisins (`js/country.js`)
- `js/api.js` : chargement et normalisation des données · `js/utils.js` : petites fonctions partagées
- `assets/World_map_with_nations.svg` : carte du monde utilisée par la page d'accueil

## Sources

- Données pays : https://github.com/mledoze/countries
- Population : https://data.worldbank.org/indicator/SP.POP.TOTL
- Drapeaux : https://flagcdn.com
- Carte SVG : https://upload.wikimedia.org/wikipedia/commons/4/46/World_map_with_nations.svg?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=original
