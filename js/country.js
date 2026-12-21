// Affiche la fiche du pays demandé avec ?code=FR.
import { getCountry, getCountriesByCodes } from "./api.js";

const code = new URLSearchParams(window.location.search).get("code");
const outName = document.getElementById("countryName");
const outFlag = document.getElementById("countryFlag");
const outArea = document.getElementById("countryArea");
const outCapital = document.getElementById("countryCapital");
const outPopulation = document.getElementById("countryPopulation");
const outNeighbors = document.getElementById("countryNeighbors");

// Insère les principales données du pays dans les éléments de sa fiche.
function showCountry(data) {
  outName.textContent = data.name.common;
  outFlag.src = data.flags.svg;
  outArea.textContent = data.area + " KM²";
  outCapital.textContent = data.capital;
  outPopulation.textContent = data.population;
}

// Crée une carte et un lien vers la fiche de chaque pays voisin.
function showNeighbors(neighbors) {
  for (const neighbor of neighbors) {
    const card = document.createElement("div");
    const flag = document.createElement("img");
    const name = document.createElement("a");
    name.href = "country.html?code=" + neighbor.cca2;
    card.className = "neighborCard";
    name.className = "neighborName";
    flag.src = neighbor.flags.svg;
    name.textContent = neighbor.name.common;

    card.appendChild(flag);
    card.appendChild(name);

    outNeighbors.appendChild(card);
  }
}

// Affiche un message si le code du pays est absent ou si son chargement échoue.
function showError(message) {
  outName.textContent = message;
  document.title = "Fiche pays indisponible";
}

if (!code) {
  showError("Aucun code pays fourni dans l’URL.");
} else {
  try {
    const country = await getCountry(code);
    const neighbors = await getCountriesByCodes(country.borders || []);
    document.title = `Données du pays : ${country.name.common}`;
    showCountry(country);
    showNeighbors(neighbors);
  } catch (error) {
    showError(error.message);
  }
}
