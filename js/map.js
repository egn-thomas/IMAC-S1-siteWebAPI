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
  if (mapIntro.classList.contains("is-fading-out")) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    mapIntro.hidden = true;
    return;
  }

  mapIntro.addEventListener(
    "transitionend",
    (event) => {
      if (event.target === mapIntro && event.propertyName === "opacity") {
        mapIntro.hidden = true;
      }
    },
    { once: true },
  );
  mapIntro.classList.add("is-fading-out");
});

let lastMobileMapWidth = 0;
let wasMobileMap = false;

// Collecte les identifiants des éléments parents pour reconnaître le pays cliqué.
function getCountryIdentifiersFromElement(element) {
  const identifiers = [];
  for (let el = element; el && el.tagName !== "svg"; el = el.parentElement) {
    if (el.id) identifiers.push(el.id);
  }
  return identifiers;
}

// Centre la carte sur la copie du milieu au chargement et après un changement d’écran.
function centerMapOnMobile() {
  const isMobile = window.matchMedia("(max-width: 700px)").matches;
  if (!isMobile) {
    wasMobileMap = false;
    return;
  }

  const map = mapContainer.querySelector("svg");
  const mapWidth = map?.getBoundingClientRect().width || 0;
  if (!mapWidth) return;

  if (!wasMobileMap || Math.abs(mapWidth - lastMobileMapWidth) > 1) {
    mapContainer.scrollLeft = mapWidth;
  }

  lastMobileMapWidth = mapWidth;
  wasMobileMap = true;
}

// Décale le scroll d’une carte entière quand il approche d’un bord.
function keepMapContinuous() {
  if (!window.matchMedia("(max-width: 700px)").matches) return;

  const mapWidth =
    mapContainer.querySelector("svg")?.getBoundingClientRect().width || 0;
  if (!mapWidth) return;

  if (mapContainer.scrollLeft < mapWidth / 2) {
    mapContainer.scrollLeft += mapWidth;
  } else if (mapContainer.scrollLeft > mapWidth * 1.5) {
    mapContainer.scrollLeft -= mapWidth;
  }
}

// Charge le SVG, adapte sa viewBox si nécessaire et gère le clic sur un pays.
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
  for (let copyIndex = 0; copyIndex < 2; copyIndex += 1) {
    const copy = svg.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    mapContainer.append(copy);
  }

  mapContainer.addEventListener("click", (event) => {
    const identifiers = getCountryIdentifiersFromElement(event.target);
    const code = identifiers
      .map((identifier) => countryLookup.get(normalizeName(identifier)))
      .find(Boolean);

    if (code) goToCountryPage(code);
    else if (identifiers.length && document.getElementById("status"))
      showStatus(`Pays non reconnu sur la carte : ${identifiers[0]}`);
  });
  mapContainer.addEventListener("scroll", keepMapContinuous, { passive: true });
  window.addEventListener("resize", centerMapOnMobile);
  centerMapOnMobile();
  // TODO : infobulle au survol (<title> dans chaque path ou élément dédié)
  // TODO : mobile (boutons +/- qui modifient le viewBox ?)
}

// Charge les pays et remplit les suggestions du champ de recherche.
async function loadSearch() {
  countries = await getAllCountries();
  buildCountryLookup();
  if (datalist) {
    datalist.innerHTML = countries
      .map((c) => `<option value="${c.name.common}">`)
      .join("");
  }
}

if (searchForm && searchInput) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = searchInput.value.trim().toLowerCase();
    const found = countries.find((c) => c.name.common.toLowerCase() === name);
    if (found) goToCountryPage(found.cca2);
    else showStatus("Aucun pays trouvé avec ce nom.");
  });
}

let countryLookup = new Map();

// Uniformise un nom pour comparer les identifiants malgré accents et ponctuation.
function normalizeName(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Associe les noms, traductions et codes de pays à leur code alpha-2.
function buildCountryLookup() {
  countryLookup = new Map();

  for (const country of countries) {
    const names = [
      country.name.common,
      country.name.official,
      country.cca2,
      country.cca3,
    ];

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
  const message = `Impossible de charger les données : ${error.message}`;
  if (document.getElementById("status")) showStatus(message);
  else console.error(message);
}
