// Page liste : tous les pays, avec recherche et filtre par région.
import { getAllCountries } from "./api.js";
import { formatNumber, showStatus } from "./utils.js";

const list = document.getElementById("countries-list");
const nameInput = document.getElementById("filter-name");
const regionSelect = document.getElementById("filter-region");
let allCountries = [];

function filterCountries() {
  // TODO : filtrer allCountries selon nameInput.value et regionSelect.value
  let allCountriesFilter = [];
  for(const country of allCountries){
    const input = nameInput.value.toLowerCase();
    const current_country = country.name.common.toLowerCase();
    if(current_country.includes(input)){
      if(regionSelect.value == country.region || regionSelect.value == ""){
        allCountriesFilter.push(country);
      }
    }
  }
  return allCountriesFilter;
}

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
  // TODO : tri (nom, population, superficie) 
}

function refresh() {
  renderCountries(filterCountries());
}

nameInput.addEventListener("input", refresh);
regionSelect.addEventListener("change", refresh);

try {
  allCountries = await getAllCountries();
  refresh();
} catch (error) {
  showStatus(`Impossible de charger les pays : ${error.message}`);
}
