# MapochoMonitor v1.2

Observatorio independiente de calidad del agua y elementos potencialmente tóxicos de la cuenca Mapocho–Maipo, Chile. Herramienta educativa y de investigación desde la medicina de la conservación y Una Salud.

**Proyecto de Jorge Leichtle · 2026–2027.** Corte documental: 2 de enero de 2027.

## Versión 1.2 — actualización documental (02/01/2027)

Esta actualización conserva la versión 1.2, la interfaz y las 23 estaciones georreferenciadas. El paquete reemplaza los archivos de igual nombre en la raíz de `main`.

- Se amplía la base de 312 a **434 registros** (159 históricos y 275 del incidente). Se incorporan 122 resultados: dos lecturas de San Enrique del 31/12 y 01/01, siete mediciones disueltas del titular del 27–30/12 citadas por LB/26 (secundarias, anexos pendientes de verificación), y 113 resultados de informes primarios DGA 423/26 (25) y 440/26 (88). Los dos ensayos corresponden respectivamente al 17 y 22 de diciembre, no a mediciones realizadas el 2 de enero; el 440/26 es preliminar.
- La lectura de San Enrique del 28/12 se corrige de 0,391 a 0,390 mg/L siguiendo el comunicado gubernamental original [GOB28]; se conserva el valor anterior y su fuente [SE28] en el campo detalle. Las lecturas nuevas son 0,400 mg/L (31/12) y 0,416 mg/L (01/01, 07:00). No se localizó una lectura oficial del 02/01 al cierre de la revisión.
- Se vinculan 117 registros adicionales a estaciones existentes; total: 347 asociaciones explícitas y 87 sin ubicación cotejada. El ensayo 423/26 identifica la estación DGA 05722002-3, vinculada al sector E7; se mantiene separada de la red RCA RM-LA. Las asociaciones DGA 440/26 son por nombre/sector de estación, no por coordenadas de muestra verificadas. Se conservan resultados censurados con su límite de detección y no se importan parámetros pendientes o suspendidos.
- Se actualiza el seguimiento de medidas (18/30), el fondo inicial anunciado de US$100 millones, el cierre de la faena, las campañas DGA, el programa de biodiversidad del SBAP y la información sobre diligencias relativas a mortalidad de fauna **sin atribución causal confirmada**.
- Todas las referencias incorporadas se encuentran en `data/referencias.json`. Las novedades fueron fechadas según publicación o revisión. No se requiere modificar la arquitectura de GitHub Pages.

## Versión 1.2 — publicación inicial (31/12/2026)

La primera publicación de la versión 1.2 conservó los 298 registros anteriores, incluidos los 159 históricos. Añadió 14 resultados recuperados de compilaciones secundarias (312 en esa publicación), mejoró el respaldo documental de siete lecturas matinales de San Enrique e incorporó el inventario espacial de 23 puntos.

- 14 estaciones E1–E14 del programa fluvial SMA, 5 puntos de la RCA del titular / CEA y 4 estaciones de la red NSCA/DGA. Coordenadas extraídas de las tablas de documentos primarios y transformadas de UTM WGS84 huso 19S a longitud/latitud WGS84.
- 230 registros vinculados explícitamente por código o por denominación/red; 82 quedan sin asociación cartográfica cotejada. Asociar una estación por nombre no equivale a verificar las coordenadas de cada muestra. Los Almendros E7 y RM-LA se mantienen separados por sus distintas coordenadas y redes. San Enrique no se ubica por aproximación; se consulta en la lista de registros sin ubicación cotejada.
- Mapa interactivo con filtros propios por elemento, fracción, periodo, fecha, red y respaldo; detalle, historial por punto, exportación CSV y descarga GeoJSON. Se representa el máximo cuantificado de la última fecha disponible, de la fecha exacta o del periodo, según el selector. Los registros censurados se distinguen y no se clasifican como concentraciones cuantificadas. Puntos sin registros se representan en gris. Las razones se refieren exclusivamente a la NCh 1333 para riego; no se estima riesgo ecológico ni se interpolan valores entre puntos.
- Se incorpora cartografía Leaflet 1.9.4 y OpenStreetMap, cargada al abrir el mapa; si no hay acceso a esos servicios, permanece disponible la vista interactiva de las coordenadas UTM documentadas.
- En el corte inicial, la última lectura matinal localizada fue 0,485 mg/L el 30/12/2026 a las 07:00; la lectura del 31/12 se incorporó posteriormente en la actualización del 02/01. El corte documental es una fecha de revisión, no de muestreo. Se incorpora el avance de medidas del comunicado oficial del 30/12, la referencia al catálogo RETC de datos/capas, el informe de situación N.º 3 de Naciones Unidas Chile (30/12, 10:30), y la nueva mesa preventiva y vigilancia costera informada por MMA O’Higgins el 30/12.
- Incorporación retrospectiva de 14 resultados del San Francisco y otros afluentes (26/11, 01/12, 04/12 y 22/12); publicaciones secundarias pendientes de cotejo con sus ensayos originales. No son mediciones del 31/12.

### Publicación inicial en GitHub Pages
1. Crear un repositorio llamado `MapochoMonitor` en GitHub.
2. Descomprimir el ZIP y subir **el contenido interior** de la carpeta, no el ZIP ni una carpeta contenedora. `index.html` debe quedar en la raíz del repositorio, al mismo nivel que `js`, `data` y `styles.css`.
3. Confirmar los cambios en la rama `main`.
4. En el repositorio, ir a **Settings → Pages → Build and deployment**, seleccionar **Deploy from a branch**, rama `main` y carpeta `/(root)`. Guardar.
5. Abrir la URL que GitHub Pages muestre cuando termine el despliegue. Habitualmente tendrá la forma `https://USUARIO.github.io/MapochoMonitor/`.

No se requieren claves API, paquetes npm ni un proceso de compilación. El mapa de fondo utiliza Leaflet y teselas OpenStreetMap por internet; el resto del sitio y el mapa UTM alternativo no requieren esas dependencias.

Para probar localmente, ejecutar desde la carpeta raíz: `python -m http.server 8000` y abrir `http://localhost:8000/`. No abrir el HTML directamente mediante `file://`, porque los navegadores pueden bloquear la carga de JSON local.

## Estructura

- `index.html`: interfaz y navegación.
- `styles.css`: diseño adaptable.
- `js/bootstrap.js`: carga y validación de los archivos JSON.
- `js/app.js`: panel, filtros, ingreso, tablas, referencias y exportación.
- `js/mapa.js`: filtros espaciales, inventario, detalle, mapa cartográfico y vista alternativa UTM.
- `js/charts.js`: gráficos temporales en Canvas.
- `js/simulator.js`: reducción hipotética.
- `data/normativa.json`: elementos, límites de riego y norma secundaria.
- `data/incidente_2026.json`: resultados documentales desde el 25 de noviembre de 2026.
- `data/registros_historicos.json`: datos anteriores a esa fecha, incluidos registros DGA 2016–2025.
- `data/referencias.json`: fuentes bibliográficas e institucionales.
- `data/estaciones.geojson`: puntos documentados y asociaciones explícitas por ID de registro.
- `data/novedades.json`: actualizaciones fechadas y referencias (IDs existentes en el archivo de fuentes).
- `assets/`: reservado para recursos gráficos.

## Actualizar una medición documental

Agregar un registro a la base correspondiente, con un identificador único y una fuente existente en `referencias.json`. Ejemplo ilustrativo de estructura, **no medición válida** (los campos con texto indicativo deben sustituirse por los verdaderos resultados):

```json
{
  "date": "AAAA-MM-DD",
  "time": "HH:MM",
  "river": "Río Mapocho",
  "station": "Nombre exacto de la estación",
  "element": "Mn",
  "value": 0,
  "qualifier": "=",
  "fraction": "Total",
  "source": "IDENTIFICADOR_DE_LA_FUENTE",
  "detail": "Número de ensayo, método, hora, página o tabla",
  "type": "Incidente",
  "status": "Documentado",
  "id": "IDENTIFICADOR_UNICO"
}
```

El campo opcional `time` indica hora local solo si fue informada. Para incorporar próximas lecturas matinales de San Enrique, añadir `"series": "san_enrique_manana"` únicamente a mediciones puntuales de las 07:00 de agua cruda y fracción no especificada, con fuente verificable. El gráfico de actualidad las utiliza automáticamente. Registrar `qualifier`: `=` (cuantificado), `≈` (aproximado/calculado) o `<` (límite de detección). Para un valor inferior al LD, `value` es el LD informado; no es una concentración medida ni debe convertirse a cero. La fracción es `Total`, `Disuelta` o `No especificada`. No imputar valores faltantes.

`status`: `Documentado` para fuente primaria o publicación institucional, `Calculado` para reconstrucciones desde valores redondeados o razones publicadas, `Secundaria` para compilaciones de terceros pendientes de cotejo. Añadir o actualizar entradas en referencias con nombre, título, URL y tipo de fuente. Usar `type: "Histórico"` para registros anteriores al 25/11/2026. Mantener la fecha de corte de la interfaz actualizada cuando se amplíe la base.

El filtro «Institucionales y primarios» excluye los registros de fuentes secundarias y los manuales. Para ver las lecturas de San Enrique en las series generales, elegir `Río Mapocho → Bocatoma San Enrique → No especificada` y «Todos los registros». El gráfico especial de actualidad incorpora el criterio de captación de 0,6 mg/L sin confundirlo con la referencia de riego de 0,2 mg/L. Para datos del Maipo, seleccionar ese río; la mayoría de las nuevas mediciones tiene fracción no informada.

El ingreso manual por la interfaz se guarda en el navegador de cada usuario, no en GitHub ni en una base central. Exportar CSV para respaldar los datos. Para incorporar esos datos al repositorio, es necesario validar la fuente y trasladarlos a los JSON. No se dispone de sincronización automática.

## Actualizar el inventario espacial

Cada punto GeoJSON conserva identificador, código, nombre, red, río, fuente, UTM original (EPSG:32719), coordenadas WGS84 (EPSG:4326, orden longitud/latitud), notas y `links` de registros. Cada vínculo tiene el ID de registro y calidad `codigo` o `nombre_red`. No añadir vínculos por mera proximidad o coincidencia de nombre entre distintas redes. Confirmar la ubicación en la tabla o informe original antes de agregar una estación. Registros sin vínculo permanecen consultables; no se dibujan en coordenadas estimadas. Las mediciones manuales no se georreferencian automáticamente.

## Advertencias e interpretación
Los límites de la NCh 1333 se utilizan como referencias de agua para riego, no como criterio de potabilidad, inocuidad de productos agrícolas o protección universal de la biodiversidad. La norma secundaria D.S. 53/2013 tiene requisitos adicionales de evaluación, áreas de vigilancia y fracciones de analitos. No procede declarar incumplimiento de esa norma a partir de una medición aislada.

Los máximos del panel son los máximos de la selección de registros disponible, no un inventario exhaustivo ni una serie histórica completa. Las compilaciones secundarias y los valores reconstruidos requieren cotejo adicional con los informes originales. Los datos se distinguen por fracción, estación y grado de respaldo. El módulo de simulación aplica una reducción aritmética uniforme; no predice el transporte, la persistencia ni la toxicidad de los elementos.

No es un servicio oficial, un sistema de monitoreo en tiempo real ni una certificación de calidad del agua.
