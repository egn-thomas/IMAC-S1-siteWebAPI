// Page d'accueil : carte SVG cliquable + recherche par nom.
import { getAllCountries } from "./api.js";
import { goToCountryPage, showStatus } from "./utils.js";

const mapContainer = document.getElementById("map-container");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const datalist = document.getElementById("countries-datalist");
const mapIntro = document.getElementById("map-intro");
const mapIntroDismiss = document.getElementById("map-intro-dismiss");
let countries = [];

mapIntroDismiss.addEventListener("click", () => {
  mapIntro.hidden = true;
});

// Remonte les parents pour trouver tous les identifiants potentiels du pays.
function getCountryIdentifiersFromElement(element) {
  const identifiers = [];
  for (let el = element; el && el.tagName !== "svg"; el = el.parentElement) {
    if (el.id) identifiers.push(el.id);
  }
  return identifiers;
}

async function loadMap() {
  const response = await fetch("assets/World_map_with_nations.svg");
  mapContainer.innerHTML = await response.text();
  const svg = mapContainer.querySelector("svg");
  if (!svg.hasAttribute("viewBox")) {
    const width = Number.parseFloat(svg.getAttribute("width"));
    const height = Number.parseFloat(svg.getAttribute("height"));
    if (width > 0 && height > 0) {
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    }
  }
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Carte du monde : cliquez sur un pays");
  svg.addEventListener("click", (event) => {
    const identifiers = getCountryIdentifiersFromElement(event.target);
    const code = identifiers
      .map((identifier) => countryLookup.get(normalizeName(identifier)))
      .find(Boolean);

    if (code) goToCountryPage(code);
    else if (identifiers.length) showStatus(`Pays non reconnu sur la carte : ${identifiers[0]}`);
  });
  // TODO : infobulle au survol (<title> dans chaque path ou élément dédié)
  // TODO : mobile (boutons +/- qui modifient le viewBox ?)
}

async function loadSearch() {
  countries = await getAllCountries();
  buildCountryLookup();
  datalist.innerHTML = countries
    .map((c) => `<option value="${c.name.common}">`)
    .join("");
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = searchInput.value.trim().toLowerCase();
  const found = countries.find((c) => c.name.common.toLowerCase() === name);
  if (found) goToCountryPage(found.cca2);
  else showStatus("Aucun pays trouvé avec ce nom.");
});

let countryLookup = new Map();

function normalizeName(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function buildCountryLookup() {
  countryLookup = new Map();

  for (const country of countries) {
    const names = [country.name.common, country.name.official, country.cca2, country.cca3];

    for (const translations of Object.values(country.translations || {})) {
      names.push(translations.common, translations.official);
    }

    for (const name of names) {
      if (name) countryLookup.set(normalizeName(name), country.cca2);
    }
  }

  const aliases = {
    usa: "US",
    "united states": "US",
    uk: "GB",
    "united kingdom": "GB",
    russie: "RU",
    russia: "RU",
    congo: "CG",
    "republique democratique du congo": "CD",
    "sud coree": "KR",
    "coree du sud": "KR",
    "nord coree": "KP",
    "coree du nord": "KP",
  };

  for (const [name, code] of Object.entries(aliases)) {
    countryLookup.set(normalizeName(name), code);
  }
}

try {
  await Promise.all([loadMap(), loadSearch()]);
} catch (error) {
  showStatus(`Impossible de charger les données : ${error.message}`);
}
