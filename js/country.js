// Affiche les données du pays demandées par ?code=FR au format JSON brut.
import { getCountry } from "./api.js";

const output = document.getElementById("country-json");
const code = new URLSearchParams(window.location.search).get("code");

function showJson(data) {
  output.textContent = JSON.stringify(data, null, 2);
}

if (!code) {
  showJson({ error: "Aucun code pays fourni dans l'URL." });
} else {
  try {
    const country = await getCountry(code);
    document.title = `Données du pays : ${country.name.common}`;
    showJson(country);
  } catch (error) {
    showJson({ error: error.message });
  }
}
