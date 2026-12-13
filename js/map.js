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

// Remonte les parents jusqu'à trouver un id ISO à 2 lettres (ex. "fr")
function getCountryCodeFromElement(element) {
  for (let el = element; el && el.tagName !== "svg"; el = el.parentElement) {
    if (/^[a-z]{2}$/i.test(el.id)) return el.id.toUpperCase(); // = champ cca2 de l'API
  }
  return null;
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
    const code = getCountryCodeFromElement(event.target);
    if (code) goToCountryPage(code);
  });
  // TODO : infobulle au survol (<title> dans chaque path ou élément dédié)
  // TODO : mobile (boutons +/- qui modifient le viewBox ?)
}

async function loadSearch() {
  countries = await getAllCountries();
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

try {
  await Promise.all([loadMap(), loadSearch()]);
} catch (error) {
  showStatus(`Impossible de charger les données : ${error.message}`);
}
