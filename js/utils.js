// Formate un nombre en français ou indique que sa valeur n’est pas renseignée.
export function formatNumber(number) {
  if (!Number.isFinite(number)) return "Non renseignée";
  return number.toLocaleString("fr-FR");
}

// Lit le code du pays demandé dans les paramètres de l’URL.
export function getCountryCodeFromUrl() {
  return new URLSearchParams(window.location.search).get("code");
}

// Affiche un message dans la zone de statut de la page.
export function showStatus(message) {
  document.getElementById("status").textContent = message;
}

// Ouvre la fiche correspondant au code du pays fourni.
export function goToCountryPage(code) {
  window.location.href = `country.html?code=${encodeURIComponent(code)}`;
}
