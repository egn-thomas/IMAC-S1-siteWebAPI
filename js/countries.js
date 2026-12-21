// Page liste : tous les pays, avec recherche et filtre par région.
import { getAllCountries } from "./api.js";
import { formatNumber, showStatus } from "./utils.js";

const list = document.getElementById("countries-list");
const nameInput = document.getElementById("filter-name");
const regionSelect = document.getElementById("filter-region");
const triSelect = document.getElementById("tri");
let allCountries = [];

// Filtre les pays selon le nom saisi et la région sélectionnée.
function filterCountries() {
  let allCountriesFilter = [];
  for (const country of allCountries) {
    const input = nameInput.value.toLowerCase();
    const current_country = country.name.common.toLowerCase();
    if (current_country.includes(input)) {
      if (regionSelect.value == country.region || regionSelect.value == "") {
        allCountriesFilter.push(country);
      }
    }
  }
  return allCountriesFilter;
}

// Trie les pays selon le critère choisi dans le formulaire.
function tri(countries) {
  let allCountriesTri = [];
  if (triSelect.value == "") {
    allCountriesTri = countries.sort((a, b) =>
      a.name.common.localeCompare(b.name.common),
    );
  } else if (triSelect.value == "Population") {
    allCountriesTri = countries.sort((a, b) => b.population - a.population);
  } else if (triSelect.value == "Superficie") {
    allCountriesTri = countries.sort((a, b) => b.area - a.area);
  }
  return allCountriesTri;
}

// Reconstruit la liste affichée et met à jour son nombre de résultats.
function renderCountries(countries) {
  list.innerHTML = "";
  for (const country of countries) {
    const item = document.createElement("li");
    item.className = "country-card";
    item.innerHTML = `
      <img src="${country.flags.svg}" alt="${country.flags.alt || `Drapeau : ${country.name.common}`}">
      <h2><a href="country.html?code=${country.cca2}">${country.name.common}</a></h2>
      <p>${country.region} · ${country.population == null ? "Population non renseignée" : `${formatNumber(country.population)} hab.`}</p>`;
    list.append(item);
  }
  showStatus(`${countries.length} pays affichés`);
}

// Applique à nouveau le filtre et le tri après un changement de contrôle.
function refresh() {
  const sort = tri(filterCountries());
  renderCountries(sort);
}

nameInput.addEventListener("input", refresh);
regionSelect.addEventListener("change", refresh);
triSelect.addEventListener("change", refresh);

try {
  allCountries = await getAllCountries();
  refresh();
} catch (error) {
  showStatus(`Impossible de charger les pays : ${error.message}`);
}
