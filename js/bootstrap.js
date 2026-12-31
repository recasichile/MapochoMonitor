"use strict";
// Las variables de datos se inicializan antes de ejecutar el panel.
let sources, elements, rivers, nsca, data, novedades, stationGeo, documentCutoff;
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
    const [norms, refs, history, incident, news, spatial] = await Promise.all([
      getJSON("data/normativa.json"),
      getJSON("data/referencias.json"),
      getJSON("data/registros_historicos.json"),
      getJSON("data/incidente_2026.json"),
      getJSON("data/novedades.json"),
      getJSON("data/estaciones.geojson")
    ]);
    ({elements, rivers, nsca} = norms);
    sources = refs;
    documentCutoff = norms.cutoff;
    stationGeo = spatial;
    novedades = news;
    if (!Array.isArray(novedades) || novedades.some(n=>!n.date||!n.title||!n.text||!Array.isArray(n.sources)||n.sources.some(s=>!sources[s]))) throw new Error("Novedades sin respaldo válido");
    data = [...history, ...incident];
    document.getElementById("documentCutoff").textContent = norms.cutoff.split("-").reverse().join("/");
    const ids = new Set();
    for (const r of data) {
      if (!r.id || ids.has(r.id) || !sources[r.source] ||
          !elements.some(e => e[0] === r.element) ||
          !rivers.includes(r.river) ||
          !Number.isFinite(r.value) || r.value < 0 ||
          !/^\d{4}-\d{2}-\d{2}$/.test(r.date) ||
          !["=", "≈", "<"].includes(r.qualifier) ||
          !["Total", "Disuelta", "No especificada"].includes(r.fraction) ||
          (r.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))) {
        throw new Error("Registro inválido o repetido: " + (r.id || "sin ID"));
      }
      ids.add(r.id);
    }
    const stationIDs = new Set(), linkedIDs = new Set();
    if (stationGeo.type !== "FeatureCollection" || !Array.isArray(stationGeo.features)) throw new Error("Mapa de estaciones inválido");
    for (const f of stationGeo.features) {
      const p=f.properties, c=f.geometry?.coordinates;
      if (!f.id || stationIDs.has(f.id) || !p || !sources[p.source] || !rivers.includes(p.river)
        || f.geometry?.type !== "Point" || !Array.isArray(c) || c.length !== 2 || !c.every(Number.isFinite)
        || c[0] < -73 || c[0] > -69 || c[1] < -35 || c[1] > -32
        || !Number.isFinite(p.utm?.east) || !Number.isFinite(p.utm?.north) || p.utm.epsg !== 32719
        || !Array.isArray(p.links)) throw new Error("Estación inválida: "+f.id);
      stationIDs.add(f.id);
      for (const link of p.links) {
        if (!ids.has(link.id) || linkedIDs.has(link.id) || !["codigo","nombre_red"].includes(link.quality)) throw new Error("Asociación de estación inválida: "+link.id);
        linkedIDs.add(link.id);
      }
    }
    await loadScript("js/charts.js");
    await loadScript("js/simulator.js");
    await loadScript("js/mapa.js");
    await loadScript("js/app.js");
    document.getElementById("loadingStatus").remove();
  } catch (err) {
    const message = document.getElementById("loadingStatus");
    message.textContent = "No se pudieron cargar los datos. Si abriste index.html desde el disco, usa un servidor web local o GitHub Pages. " + err.message;
    message.setAttribute("role", "alert");
    console.error(err);
  }
})();
