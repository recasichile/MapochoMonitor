"use strict";
// Las variables de datos se inicializan antes de ejecutar el panel.
let sources, elements, rivers, nsca, data;
async function getJSON(path) {
  const response = await fetch(new URL(path, document.baseURI));
  if (!response.ok) throw new Error(path + " · HTTP " + response.status);
  return response.json();
}
function loadScript(path) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = new URL(path, document.baseURI);
    s.onload = resolve;
    s.onerror = () => reject(new Error("No se pudo cargar " + path));
    document.head.appendChild(s);
  });
}
(async function init() {
  try {
    const [norms, refs, history, incident] = await Promise.all([
      getJSON("data/normativa.json"),
      getJSON("data/referencias.json"),
      getJSON("data/registros_historicos.json"),
      getJSON("data/incidente_2026.json")
    ]);
    ({elements, rivers, nsca} = norms);
    sources = refs;
    data = [...history, ...incident];
    const ids = new Set();
    for (const r of data) {
      if (!r.id || ids.has(r.id) || !sources[r.source] ||
          !elements.some(e => e[0] === r.element) ||
          !rivers.includes(r.river) ||
          !Number.isFinite(r.value) || r.value < 0 ||
          !/^\d{4}-\d{2}-\d{2}$/.test(r.date) ||
          !["=", "≈", "<"].includes(r.qualifier) ||
          !["Total", "Disuelta", "No especificada"].includes(r.fraction)) {
        throw new Error("Registro inválido o repetido: " + (r.id || "sin ID"));
      }
      ids.add(r.id);
    }
    await loadScript("js/charts.js");
    await loadScript("js/simulator.js");
    await loadScript("js/app.js");
    document.getElementById("loadingStatus").remove();
  } catch (err) {
    const message = document.getElementById("loadingStatus");
    message.textContent = "No se pudieron cargar los datos. Si abriste index.html desde el disco, usa un servidor web local o GitHub Pages. " + err.message;
    message.setAttribute("role", "alert");
    console.error(err);
  }
})();
