// Sources publiques sans clé API ; les données sont normalisées ici pour les pages.
const COUNTRIES_URL =
  "https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json";
const POPULATION_URL =
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=400&mrnev=1";

let countriesPromise;

// Récupère une URL et renvoie son contenu JSON, en signalant les erreurs HTTP.
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Erreur API (${response.status})`);
  return response.json();
}

// Charge les pays une seule fois et leur associe les populations disponibles.
function loadCountries() {
  if (!countriesPromise) {
    countriesPromise = Promise.all([
      fetchJson(COUNTRIES_URL),
      fetchJson(POPULATION_URL).catch(() => null),
    ])
      .then(([countries, populationResponse]) => {
        const populationByCode = new Map(
          (populationResponse?.[1] || [])
            .filter((entry) => entry.value != null)
            .map((entry) => [entry.countryiso3code, entry.value]),
        );

        return countries.map((country) => ({
          ...country,
          population: populationByCode.get(country.cca3) ?? null,
          flags: {
            svg: `https://flagcdn.com/${country.cca2.toLowerCase()}.svg`,
            alt: `Drapeau de ${country.name.common}`,
          },
        }));
      })
      .catch((error) => {
        countriesPromise = null;
        throw error;
      });
  }

  return countriesPromise;
}

// Renvoie la liste complète des pays normalisée par loadCountries.
export function getAllCountries() {
  return loadCountries();
}

// Recherche un pays à partir de son code ISO alpha-2 ou alpha-3.
export async function getCountry(code) {
  const normalizedCode = code.toUpperCase();
  const countries = await loadCountries();
  const country = countries.find(
    (item) => item.cca2 === normalizedCode || item.cca3 === normalizedCode,
  );
  if (!country) throw new Error(`Pays introuvable (${normalizedCode})`);
  return country;
}

// codes : tableau de cca3, ex. ["DEU", "BEL"]
// Renvoie les pays correspondant aux codes ISO alpha-3 fournis.
export async function getCountriesByCodes(codes) {
  const normalizedCodes = new Set(codes.map((code) => code.toUpperCase()));
  const countries = await loadCountries();
  return countries.filter((country) => normalizedCodes.has(country.cca3));
}

// Renvoie les pays appartenant à la région demandée.
export async function getCountriesByRegion(region) {
  const countries = await loadCountries();
  return countries.filter((country) => country.region === region);
}
