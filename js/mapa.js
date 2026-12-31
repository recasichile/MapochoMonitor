"use strict";
// El mapa usa únicamente asociaciones explícitas por ID; nunca geocodifica nombres.
const mapColors={none:"#7a8d9b",ld:"#47799c",within:"#26856e",low:"#d39a28",mid:"#e4782d",high:"#c2423e",extreme:"#792956"};
function spatialClass(r){
 if(!r)return "none";if(r.qualifier==="<")return "ld";
 const ratio=r.value/limit(r.element);
 return ratio<=1?"within":ratio<=5?"low":ratio<=10?"mid":ratio<=100?"high":"extreme";
}
function spatialReading(records,mode,date){
 let rs=records.filter(r=>r.date<=date);
 if(mode==="exact")rs=rs.filter(r=>r.date===date);
 if(mode==="latest"&&rs.length){const day=rs.map(r=>r.date).sort().pop();rs=rs.filter(r=>r.date===day)}
 const quantified=rs.filter(r=>r.qualifier!=="<");
 // En ausencia de cuantificados se muestra un LD, nunca como concentración.
 return (quantified.length?quantified:rs).slice().sort((a,b)=>b.value-a.value||b.date.localeCompare(a.date)||(b.time||"").localeCompare(a.time||"")||a.id.localeCompare(b.id))[0]||null;
}
const mapState={ready:false,selected:null,entries:[],unlocated:[],history:[],base:false,requested:false,failed:false,needsFit:false,engine:null,layer:null,zoom:1,center:null,markers:new Map()};
function spatialFilters(){return {element:$("mapElement").value,fraction:$("mapFraction").value,period:$("mapPeriod").value,date:$("mapDate").value||documentCutoff,mode:$("mapMode").value,network:$("mapNetwork").value,confidence:$("mapConfidence").value,empty:$("mapShowEmpty").checked}}
function spatialMatches(r,f){
 return r.element===f.element&&r.fraction===f.fraction&&r.date<=f.date
 &&(f.period==="all"||f.period==="inc"&&r.date>="2026-11-25"||f.period==="hist"&&r.date<"2026-11-25"||f.period==="2025"&&r.date.startsWith("2025-"))
 &&(f.confidence==="all"||["Documentado","Calculado"].includes(r.status));
}
function spatialGroupKey(r){return r.river+" | "+r.station}
function spatialEntries(f){
 const byID=new Map(data.map(r=>[r.id,r])), linked=new Set(), spatial=[];
 for(const feature of stationGeo.features){
  const p=feature.properties;
  const associations=new Map(p.links.map(l=>[l.id,l.quality]));
  p.links.forEach(l=>linked.add(l.id));
  const records=p.links.map(l=>byID.get(l.id)).filter(r=>r&&spatialMatches(r,f));
  const reading=spatialReading(records,f.mode,f.date);
  const entry={id:feature.id,feature,records,reading,quality:reading?associations.get(reading.id):null,associations};
  if((f.network==="all"||f.network===p.network)&&(f.empty||reading))spatial.push(entry);
 }
 const groups=new Map();
 for(const r of data.filter(r=>!linked.has(r.id)&&spatialMatches(r,f))){
  const key=spatialGroupKey(r);
  if(!groups.has(key))groups.set(key,{id:"unlocated:"+key,name:r.station,river:r.river,records:[],feature:null});
  groups.get(key).records.push(r);
 }
 let unlocated=[...groups.values()].map(e=>({...e,reading:spatialReading(e.records,f.mode,f.date)})).filter(e=>e.reading).sort((a,b)=>a.name.localeCompare(b.name,"es"));
 return {spatial,unlocated};
}
function setSpatialPeriod(){
 const period=$("mapPeriod").value;
 const date=$("mapDate");
 if(period==="2025")date.value="2025-12-31";
 else if(period==="hist")date.value="2026-11-24";
 else date.value=documentCutoff;
 date.min=period==="inc"?"2026-11-25":period==="2025"?"2025-01-01":"";
 date.max=period==="2025"?"2025-12-31":period==="hist"?"2026-11-24":documentCutoff;
}
function resetSpatial(){
 $("mapElement").value="Mn";$("mapFraction").value="Total";$("mapPeriod").value="inc";
 setSpatialPeriod();$("mapMode").value="latest";$("mapNetwork").value="all";$("mapConfidence").value="all";$("mapShowEmpty").checked=true;
 mapState.selected=null;mapState.zoom=1;mapState.center=null;renderMap();fitSpatial();
}
function initSpatial(){
 mapState.ready=true;
 opts($("mapElement"),elements.map(e=>[e[0],e[1]+" ("+e[0]+")"]),"Mn");
 opts($("mapNetwork"),[["all","Todas las redes"],...[...new Set(stationGeo.features.map(f=>f.properties.network))]],"all");
 setSpatialPeriod();
 ["mapElement","mapFraction","mapDate","mapMode","mapNetwork","mapConfidence","mapShowEmpty"].forEach(id=>$(id).addEventListener("change",()=>{
  if(id==="mapDate"){const input=$(id);if(!input.value)input.value=input.max;if(input.value>input.max)input.value=input.max;if(input.min&&input.value<input.min)input.value=input.min;}
  renderMap();
 }));
 $("mapPeriod").addEventListener("change",()=>{setSpatialPeriod();renderMap()});
 $("mapReset").onclick=resetSpatial;
 $("mapFit").onclick=fitSpatial;
 $("mapZoomIn").onclick=()=>zoomSpatial(1.45);
 $("mapZoomOut").onclick=()=>zoomSpatial(1/1.45);
 $("mapBaseToggle").onclick=()=>{
  if(mapState.engine){mapState.base=!mapState.base;displaySpatialMap();}
  else {if(mapState.requested&&!mapState.failed)return;mapState.requested=false;mapState.failed=false;ensureSpatialEngine();}
 };
 $("mapCSV").onclick=()=>downloadCSV(mapState.history,"MapochoMonitor_estacion_filtrada.csv");
 $("mapGeoDownload").onclick=()=>{
  const link=document.createElement("a");link.href=new URL("data/estaciones.geojson",document.baseURI);link.download="estaciones.geojson";link.click();
 };
 $("mapSanEnrique").onclick=()=>{
  $("mapElement").value="Mn";$("mapFraction").value="No especificada";$("mapPeriod").value="inc";setSpatialPeriod();$("mapMode").value="latest";$("mapNetwork").value="all";$("mapConfidence").value="all";
  mapState.selected="unlocated:Río Mapocho | Bocatoma San Enrique";renderMap();
 };
 for(const id of ["mapFallback","mapStationList","mapUnlocated"]){
  $(id).addEventListener("click",ev=>{const target=ev.target.closest("[data-map-id]");if(target)selectSpatial(target.dataset.mapId)});
  $(id).addEventListener("keydown",ev=>{const target=ev.target.closest("[data-map-id]");if(target&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();selectSpatial(target.dataset.mapId)}});
 }
}
function spatialName(e){return e.feature?e.feature.properties.name:e.name}
function spatialRatio(r){return r&&r.qualifier!=="<"?rate(r):r?"LD · sin clasificación":"Sin datos"}
function spatialQuality(q){return q==="codigo"?"Por código / red":q==="nombre_red"?"Por nombre / red":"Sin asociación en el filtro"}
function spatialAge(r,date){return Math.round((Date.parse(date)-Date.parse(r.date))/86400000)}
function renderMap(){
 if(!mapState.ready)initSpatial();
 const f=spatialFilters(),out=spatialEntries(f);
 mapState.entries=out.spatial;mapState.unlocated=out.unlocated;
 const entries=mapState.entries,unlocated=mapState.unlocated;
 const withData=entries.filter(e=>e.reading);
 const exceed=withData.filter(e=>e.reading.qualifier!=="<"&&e.reading.value>limit(e.reading.element));
 if(![...entries,...unlocated].some(e=>e.id===mapState.selected))mapState.selected=(withData[0]||entries[0]||unlocated[0])?.id||null;
 $("mapRule").textContent=(f.mode==="latest"?"Se muestra el máximo cuantificado de la última fecha con registros hasta el día elegido.":f.mode==="exact"?"Se muestra el máximo cuantificado de la fecha elegida.":"Se muestra el máximo cuantificado del periodo hasta la fecha elegida.")+" Si solo hay límites de detección, se muestra un LD sin clasificar. No se mezclan fracciones.";
 $("mapMetrics").innerHTML=kpi("Puntos de la red",stationGeo.features.length,"Tres redes documentadas")+kpi("Puntos visibles",entries.length,withData.length+" con resultado en la selección")+kpi("Sobre referencia de riego",exceed.length,"Puntos con resultado cuantificado o aproximado","red")+kpi("Grupos sin coordenada cotejada",unlocated.length,"Resultados conservados sin marcador");
 $("mapStationList").innerHTML=entries.map(e=>{
  const p=e.feature.properties, r=e.reading;
  return '<tr class="'+(e.id===mapState.selected?"map-selected-row":"")+'"><td><button class="map-link" data-map-id="'+esc(e.id)+'"><i class="map-circle" style="--dot:'+mapColors[spatialClass(r)]+'"></i><b>'+esc(p.code)+' · '+esc(p.name)+'</b></button><small>'+esc(p.network)+' · '+esc(p.river)+'</small></td><td>'+esc(val(r))+'<small>'+esc(spatialRatio(r))+'</small></td><td>'+(r?fullDate(r)+'<small>'+spatialAge(r,f.date)+' d antes de la fecha elegida</small>':"—")+'</td><td>'+esc(spatialQuality(e.quality))+'</td></tr>';
 }).join("")||'<tr><td colspan="4" class="empty">No hay estaciones visibles para los filtros.</td></tr>';
 $("mapUnlocated").innerHTML=unlocated.length?'<div class="map-unlocated-grid">'+unlocated.map(e=>'<button class="map-unlocated '+(e.id===mapState.selected?"selected":"")+'" data-map-id="'+esc(e.id)+'"><b>'+esc(e.name)+'</b><small>'+esc(e.river)+'</small><span>'+esc(val(e.reading))+' mg/L · '+fullDate(e.reading)+' · '+e.records.length+' registros</span></button>').join("")+'</div>':'<p class="empty">No hay registros sin coordenadas para este filtro.</p>';
 renderSpatialDetail();
 displaySpatialMap();
 ensureSpatialEngine();
}
function selectSpatial(id){
 if(![...mapState.entries,...mapState.unlocated].some(e=>e.id===id))return;
 mapState.selected=id;renderMap();
}
function renderSpatialDetail(){
 const e=[...mapState.entries,...mapState.unlocated].find(e=>e.id===mapState.selected);
 const box=$("mapDetail"), chartWrap=$("mapChartWrap"), f=spatialFilters();
 if(!e){box.innerHTML='<h2>Detalle de estación</h2><p class="empty">No hay puntos o registros para los filtros elegidos.</p>';chartWrap.classList.add("hidden");return}
 const p=e.feature?.properties,r=e.reading;
 const coords=e.feature?.geometry.coordinates;
 box.innerHTML='<div class="map-detail-head"><span class="eyebrow">'+(p?esc(p.code)+" · "+esc(p.network):"UBICACIÓN NO COTEJADA")+'</span><h2>'+esc(spatialName(e))+'</h2><p class="muted">'+esc(p?.river||e.river)+'</p></div>'
 +(r?'<div class="map-reading" style="--result:'+mapColors[spatialClass(r)]+'"><span>'+esc(eInfo(r.element)[1])+' · '+esc(r.fraction)+'</span><strong>'+esc(val(r))+' <small>mg/L</small></strong><span>'+esc(spatialRatio(r))+' · '+fullDate(r)+'</span></div><p class="mini">'+spatialAge(r,f.date)+' días antes de la fecha elegida · Referencia riego: '+fmt(limit(r.element))+' mg/L '+sourceLink("N")+'</p><p>'+sourceFor(r)+' '+pill(r)+'</p><p class="mini">'+esc(r.station)+' · '+esc(r.detail)+'</p>':'<div class="empty">Sin mediciones seleccionadas para esta estación; el punto por sí solo no indica contaminación ni ausencia de ella.</div>')
 +(p?'<dl class="map-coordinate-detail"><dt>Coordenadas WGS84</dt><dd>'+fmt(coords[1])+'°, '+fmt(coords[0])+'°</dd><dt>UTM WGS84 19S</dt><dd>E '+p.utm.east+' · N '+p.utm.north+'</dd><dt>Fuente de ubicación</dt><dd>'+sourceLink(p.source)+'</dd><dt>Correspondencia del resultado</dt><dd>'+esc(spatialQuality(e.quality))+'</dd></dl><p class="mini">'+esc(p.note)+'</p>':'<p class="notice">Sin coordenada de muestreo verificada: el resultado se conserva en la base, pero no se coloca en el mapa.</p>')
 +(e.quality==="nombre_red"?'<p class="notice">Asociación nominal; no se ha cotejado la coordenada individual de esta muestra.</p>':"");
 mapState.history=e.records;
 chartWrap.classList.toggle("hidden",!e.records.length);
 if(e.records.length){
  renderChart("mapChart","mapChartCaption",e.records,f.element,"log");
  $("mapChartCaption").innerHTML+='<br>Incluye registros del periodo y fracción seleccionados hasta la fecha de referencia. No es una serie en tiempo real.';
 }
}
function spatialBounds(){
 const pts=stationGeo.features.map(f=>f.properties.utm);
 const xs=pts.map(p=>p.east),ys=pts.map(p=>p.north);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 const scale=Math.max((maxX-minX)/830,(maxY-minY)/445);
 return {cx,cy,scale};
}
function renderCoordinateMap(){
 const b=spatialBounds(),w=900,h=520,z=mapState.zoom;
 let c=mapState.center||{x:450,y:260};
 const vw=w/z,vh=h/z,x0=Math.max(0,Math.min(w-vw,c.x-vw/2)),y0=Math.max(0,Math.min(h-vh,c.y-vh/2));
 const project=(p)=>[450+(p.east-b.cx)/b.scale,260-(p.north-b.cy)/b.scale];
 let grid="";
 const left=b.cx-450*b.scale,right=b.cx+450*b.scale, bottom=b.cy-260*b.scale,top=b.cy+260*b.scale;
 for(let e=Math.ceil(left/20000)*20000;e<=right;e+=20000){const x=project({east:e,north:b.cy})[0];grid+='<path d="M'+x+' 0V520"/><text x="'+(x+5)+'" y="506">'+e/1000+' km E</text>'}
 for(let n=Math.ceil(bottom/20000)*20000;n<=top;n+=20000){const y=project({east:b.cx,north:n})[1];grid+='<path d="M0 '+y+'H900"/><text x="8" y="'+(y-5)+'">'+n/1000+' km N</text>'}
 const entries=mapState.entries.slice().sort((a,b)=>Number(!!a.reading)-Number(!!b.reading)||Number(a.id===mapState.selected)-Number(b.id===mapState.selected));
 const dots=entries.map(e=>{
  const [x,y]=project(e.feature.properties.utm),selected=e.id===mapState.selected,r=e.reading;
  const title=esc(e.feature.properties.code+" · "+spatialName(e)+" · "+(r?val(r)+" mg/L, "+fullDate(r):"sin datos seleccionados"));
  return '<g tabindex="0" role="button" aria-label="'+title+'" data-map-id="'+esc(e.id)+'" class="map-point"><title>'+title+'</title>'+(selected?'<circle cx="'+x+'" cy="'+y+'" r="'+14/z+'" fill="none" stroke="#123d4b" stroke-width="'+3/z+'"/>':"")+'<circle cx="'+x+'" cy="'+y+'" r="'+(r?8:6)/z+'" fill="'+mapColors[spatialClass(r)]+'" stroke="'+(e.quality==="nombre_red"?"#183e50":"#fff")+'" stroke-width="'+2.5/z+'" '+(e.quality==="nombre_red"?'stroke-dasharray="'+4/z+' '+2/z+'"':"")+'/></g>';
 }).join("");
 $("mapFallback").innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+x0+' '+y0+' '+vw+' '+vh+'" aria-label="Posición relativa de estaciones en coordenadas UTM" preserveAspectRatio="xMidYMid meet"><rect width="900" height="520" fill="#edf4f3"/><g class="map-grid">'+grid+'</g><g><text x="865" y="28" class="map-north">N</text><path d="M869 36l-8 19h16z" fill="#365763"/></g>'+dots+'</svg>';
}
function setMapStatus(text){$("mapEngineStatus").textContent=text}
function displaySpatialMap(){
 const active=mapState.base&&mapState.engine;
 $("mapCanvas").classList.toggle("hidden",!active);
 $("mapFallback").classList.toggle("hidden",!!active);
 $("mapBaseToggle").textContent=active?"Vista sin cartografía":mapState.engine?"Vista cartográfica":mapState.failed?"Reintentar cartografía":mapState.requested?"Cargando cartografía…":"Cargar cartografía";
 if(active){
  updateLeafletPoints();
  mapState.engine.invalidateSize();
  if(mapState.needsFit&&!$("mapa").classList.contains("hidden")){mapState.needsFit=false;fitSpatial();}
  setMapStatus("Cartografía OpenStreetMap · marcadores de estaciones documentadas. Acerca el mapa para distinguir puntos próximos.");
 }else{
  renderCoordinateMap();
  if(mapState.engine)setMapStatus("Vista de coordenadas UTM WGS84, huso 19 Sur · sin cartografía de fondo.");
 }
}
function fitSpatial(){
 mapState.zoom=1;mapState.center=null;
 if(mapState.engine&&mapState.base){
  const pts=(mapState.entries.length?mapState.entries.map(e=>e.feature):stationGeo.features).map(f=>[f.geometry.coordinates[1],f.geometry.coordinates[0]]);
  if(pts.length)mapState.engine.fitBounds(pts,{padding:[25,25],maxZoom:13});
 }else if(mapState.ready)renderCoordinateMap();
}
function zoomSpatial(factor){
 if(mapState.engine&&mapState.base){mapState.engine.setZoom(mapState.engine.getZoom()+(factor>1?1:-1));return}
 const e=mapState.entries.find(e=>e.id===mapState.selected),b=spatialBounds();
 if(e){const p=e.feature.properties.utm;mapState.center={x:450+(p.east-b.cx)/b.scale,y:260-(p.north-b.cy)/b.scale}}
 mapState.zoom=Math.max(1,Math.min(12,mapState.zoom*factor));renderCoordinateMap();
}
function updateLeafletPoints(){
 const L=window.L;mapState.layer.clearLayers();mapState.markers.clear();
 const entries=mapState.entries.slice().sort((a,b)=>Number(!!a.reading)-Number(!!b.reading)||Number(a.id===mapState.selected)-Number(b.id===mapState.selected));
 for(const e of entries){
  const [lon,lat]=e.feature.geometry.coordinates,r=e.reading;
  const marker=L.circleMarker([lat,lon],{radius:e.id===mapState.selected?10:r?8:6,fillColor:mapColors[spatialClass(r)],fillOpacity:.94,weight:e.id===mapState.selected?4:2.4,color:e.id===mapState.selected?"#103d4b":e.quality==="nombre_red"?"#304958":"#fff",dashArray:e.quality==="nombre_red"?"4 3":null});
  marker.bindTooltip(esc(e.feature.properties.code+" · "+spatialName(e)+" · "+(r?val(r)+" mg/L · "+fullDate(r):"Sin datos seleccionados")),{direction:"top"});
  marker.on("click",()=>selectSpatial(e.id));marker.addTo(mapState.layer);mapState.markers.set(e.id,marker);
 }
}
function ensureSpatialEngine(){
 if(mapState.requested||mapState.engine)return;
 mapState.requested=true;mapState.failed=false;
 $("mapBaseToggle").textContent="Cargando cartografía…";
 // La vista UTM funciona sin ninguna dependencia externa. Leaflet se incorpora solo al abrir esta pestaña.
 let load;
 if(window.L&&document.getElementById("leafletStyle")?.sheet)load=Promise.resolve();
 else load=new Promise((resolve,reject)=>{
  let settled=false,cssReady=false,jsReady=!!window.L;
  const check=()=>{if(!settled&&cssReady&&jsReady){settled=true;clearTimeout(timer);resolve()}};
  const fail=()=>{if(!settled){settled=true;clearTimeout(timer);reject(new Error("Cartografía no disponible"))}};
  const timer=setTimeout(fail,9000);
  const oldCSS=document.getElementById("leafletStyle");if(oldCSS)oldCSS.remove();
  const link=document.createElement("link");link.id="leafletStyle";link.rel="stylesheet";link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";link.onload=()=>{cssReady=true;check()};link.onerror=fail;document.head.appendChild(link);
  if(!jsReady){const old=document.getElementById("leafletScript");if(old)old.remove();const script=document.createElement("script");script.id="leafletScript";script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.onload=()=>{jsReady=!!window.L;if(jsReady)check();else fail()};script.onerror=fail;document.head.appendChild(script)}else check();
 });
 load.then(()=>{
  if(mapState.engine)return;
  const L=window.L;mapState.engine=L.map($("mapCanvas"),{scrollWheelZoom:false,zoomControl:false});
  let failures=0,loaded=0;
  const tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19});
  tiles.on("tileload",()=>{loaded++});
  tiles.on("tileerror",()=>{failures++;if(failures>=5&&!loaded){mapState.base=false;displaySpatialMap();setMapStatus("No se pudo acceder al fondo cartográfico. Se mantiene la vista de coordenadas documentadas.")}});
  tiles.addTo(mapState.engine);mapState.layer=L.layerGroup().addTo(mapState.engine);
  mapState.base=true;mapState.needsFit=true;displaySpatialMap();
 }).catch(()=>{
  mapState.failed=true;
  $("mapBaseToggle").textContent="Reintentar cartografía";
  setMapStatus("Cartografía externa no disponible. Vista interactiva de coordenadas UTM WGS84, huso 19 Sur.");
 });
}
function resizeSpatialMap(){
 if(!mapState.ready)return;
 if(mapState.base&&mapState.engine)mapState.engine.invalidateSize();
 renderSpatialDetail();
}
