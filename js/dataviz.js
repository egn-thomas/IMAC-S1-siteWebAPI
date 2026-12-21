// Graphiques faits main (aucune librairie autorisée).
// items : [{ label: "France", value: 68000000 }, ...]
// Dessine un graphique en barres ou un message si aucune donnée n’est disponible.
export function drawBarChart(container, items, title) {
  if (items.length === 0) {
    container.innerHTML = `<figcaption>${title}</figcaption><p>Données indisponibles.</p>`;
    return;
  }

  const max = Math.max(...items.map((item) => item.value));
  container.innerHTML = `
    <figcaption>${title}</figcaption>
    <ul class="bar-chart">
      ${items
        .map(
          (item) => `
        <li>
          <label>${item.label}
            <meter min="0" max="${max}" value="${item.value}">${item.value}</meter>
          </label>
        </li>`,
        )
        .join("")}
    </ul>`;
  // TODO : valeurs affichées en texte, tri, mise en avant du pays courant, version SVG ?
}
