# MapochoMonitor v1.0

Observatorio independiente de calidad del agua y elementos potencialmente tóxicos de la cuenca del río Mapocho, Chile. Herramienta educativa y de investigación desde la medicina de la conservación y Una Salud.

**Proyecto de Jorge Leichtle · 2026.** Corte documental: 29 de diciembre de 2026.

## Publicación en GitHub Pages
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
- `assets/`: reservado para recursos gráficos.

## Actualizar una medición documental

Agregar un registro a la base correspondiente, con un identificador único y una fuente existente en `referencias.json`. Ejemplo ilustrativo de estructura, **no medición válida** (los campos con texto indicativo deben sustituirse por los verdaderos resultados):

```json
{
  "date": "AAAA-MM-DD",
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

Registrar `qualifier`: `=` (cuantificado), `≈` (aproximado/calculado) o `<` (límite de detección). Para un valor inferior al LD, `value` es el LD informado; no es una concentración medida ni debe convertirse a cero. La fracción es `Total`, `Disuelta` o `No especificada`. No imputar valores faltantes.

`status`: `Documentado` para fuente primaria o publicación institucional, `Calculado` para reconstrucciones desde valores redondeados o razones publicadas, `Secundaria` para compilaciones de terceros pendientes de cotejo. Añadir o actualizar entradas en referencias con nombre, título, URL y tipo de fuente. Usar `type: "Histórico"` para registros anteriores al 25/11/2026. Mantener la fecha de corte de la interfaz actualizada cuando se amplíe la base.

El ingreso manual por la interfaz se guarda en el navegador de cada usuario, no en GitHub ni en una base central. Exportar CSV para respaldar los datos. Para incorporar esos datos al repositorio, es necesario validar la fuente y trasladarlos a los JSON. No se dispone de sincronización automática.

## Advertencias e interpretación
Los límites de la NCh 1333 se utilizan como referencias de agua para riego, no como criterio de potabilidad, inocuidad de productos agrícolas o protección universal de la biodiversidad. La norma secundaria D.S. 53/2013 tiene requisitos adicionales de evaluación, áreas de vigilancia y fracciones de analitos. No procede declarar incumplimiento de esa norma a partir de una medición aislada.

Los máximos del panel son los máximos de la selección de registros disponible, no un inventario exhaustivo ni una serie histórica completa. Las compilaciones secundarias y los valores reconstruidos requieren cotejo adicional con los informes originales. Los datos se distinguen por fracción, estación y grado de respaldo. El módulo de simulación aplica una reducción aritmética uniforme; no predice el transporte, la persistencia ni la toxicidad de los elementos.

No es un servicio oficial, un sistema de monitoreo en tiempo real ni una certificación de calidad del agua.
