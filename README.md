# MapochoMonitor v1.1

Observatorio independiente de calidad del agua y elementos potencialmente tóxicos de la cuenca Mapocho–Maipo, Chile. Herramienta educativa y de investigación desde la medicina de la conservación y Una Salud.

**Proyecto de Jorge Leichtle · 2026.** Corte documental: 30 de diciembre de 2026.

## Actualización incremental v1.1 (30/12/2026)

Si ya tienes publicada la v1.0 en GitHub Pages, descomprime el paquete y sube los archivos y carpetas interiores a la raíz de `main`. Confirma la sustitución de los archivos de igual nombre. No elimines archivos del repositorio ni cambies GitHub Pages. Esta actualización conserva intactos los 159 registros históricos y los 95 del incidente de la v1.0; incorpora 44 resultados adicionales (298 en total, 139 del incidente). No modifica `registros_historicos.json` ni los registros locales del navegador.

- Lecturas de las 07:00 de San Enrique del 23 al 30 de diciembre: fracción no indicada en las publicaciones; se distingue de los resultados de Mn disuelto, de los máximos diarios y de las muestras de aguas arriba de la planta.
- Se añaden resultados del 19 de diciembre de la planilla de la SISS citada en un escrito institucional del CDE (SNIFA), y otras mediciones de Los Almendros, San Francisco y Maipo atribuidas a los informes DGA/SMA en fuentes secundarias.
- **38 de los 44 resultados añadidos son secundarios**: el informe de laboratorio original no pudo cotejarse. Los otros seis están respaldados por el escrito CDE consultado, que cita una planilla SISS, no por el informe de ensayo individual. El portal muestra este estado.
- Para el 28/12, se usa la lectura puntual matinal de 0,391 mg/L publicada en el balance del día, no 0,544 mg/L de una compilación sin horario cotejado. Para el 24/12 se conserva 0,83 mg/L, tal como lo publica la fuente consultada, sin añadir precisión.
- El episodio de 2025 dispone de registros tabulares DGA en la base original. Se agrega el antecedente periodístico del 29/12 sin duplicar las mediciones ni convertir porcentajes de prensa en concentraciones.
- Se agrega el nuevo apartado de actualidad ambiental: seguimiento oficial anunciado de agua, sedimentos y biodiversidad, Plan Una Salud y acceso a portales oficiales.
- El río Maipo se amplía como curso independiente. Las cifras preliminares no prueban causalidad con la descarga; tampoco corresponde aplicar automáticamente la norma secundaria para áreas MP-1 / MP-2 a la desembocadura.

### Publicación inicial en GitHub Pages
1. Crear un repositorio llamado `MapochoMonitor` en GitHub.
2. Descomprimir el ZIP y subir **el contenido interior** de la carpeta, no el ZIP ni una carpeta contenedora. `index.html` debe quedar en la raíz del repositorio, al mismo nivel que `js`, `data` y `styles.css`.
3. Confirmar los cambios en la rama `main`.
4. En el repositorio, ir a **Settings → Pages → Build and deployment**, seleccionar **Deploy from a branch**, rama `main` y carpeta `/(root)`. Guardar.
5. Abrir la URL que GitHub Pages muestre cuando termine el despliegue. Habitualmente tendrá la forma `https://USUARIO.github.io/MapochoMonitor/`.

No se requieren dependencias externas, claves API, paquetes npm ni un proceso de compilación.

Para probar localmente, ejecutar desde la carpeta raíz: `python -m http.server 8000` y abrir `http://localhost:8000/`. No abrir el HTML directamente mediante `file://`, porque los navegadores pueden bloquear la carga de JSON local.

## Estructura

- `index.html`: interfaz y navegación.
- `styles.css`: diseño adaptable.
- `js/bootstrap.js`: carga y validación de los archivos JSON.
- `js/app.js`: panel, filtros, ingreso, tablas, referencias y exportación.
- `js/charts.js`: gráficos temporales en Canvas.
- `js/simulator.js`: reducción hipotética.
- `data/normativa.json`: elementos, límites de riego y norma secundaria.
- `data/incidente_2026.json`: resultados documentales desde el 25 de noviembre de 2026.
- `data/registros_historicos.json`: datos anteriores a esa fecha, incluidos registros DGA 2016–2025.
- `data/referencias.json`: fuentes bibliográficas e institucionales.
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

## Advertencias e interpretación
Los límites de la NCh 1333 se utilizan como referencias de agua para riego, no como criterio de potabilidad, inocuidad de productos agrícolas o protección universal de la biodiversidad. La norma secundaria D.S. 53/2013 tiene requisitos adicionales de evaluación, áreas de vigilancia y fracciones de analitos. No procede declarar incumplimiento de esa norma a partir de una medición aislada.

Los máximos del panel son los máximos de la selección de registros disponible, no un inventario exhaustivo ni una serie histórica completa. Las compilaciones secundarias y los valores reconstruidos requieren cotejo adicional con los informes originales. Los datos se distinguen por fracción, estación y grado de respaldo. El módulo de simulación aplica una reducción aritmética uniforme; no predice el transporte, la persistencia ni la toxicidad de los elementos.

No es un servicio oficial, un sistema de monitoreo en tiempo real ni una certificación de calidad del agua.
