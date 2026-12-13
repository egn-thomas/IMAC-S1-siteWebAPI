export function formatNumber(number) {
  if (!Number.isFinite(number)) return "Non renseignée";
  return number.toLocaleString("fr-FR");
}

export function getCountryCodeFromUrl() {
  return new URLSearchParams(window.location.search).get("code");
}

export function showStatus(message) {
  document.getElementById("status").textContent = message;
}

export function goToCountryPage(code) {
  window.location.href = `country.html?code=${encodeURIComponent(code)}`;
}
