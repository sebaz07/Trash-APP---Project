# RastreaTuBasura — prototipo académico (v2.0, TypeScript)

Prototipo web para consultar horarios de demostración, avisos y una ruta simulada de recolección de residuos. Los datos, sectores, fechas y posiciones son **ficticios**; no corresponde a un prestador oficial.

- **Actividad 4:** prototipo funcional en HTML, CSS y JavaScript (`legado/app_prototipo_act4.js`).
- **Actividad 6:** transcripción a **TypeScript orientado a objetos** (`src/`), con la misma estructura de pantallas y un estilo visual renovado.

**Ver en línea:** https://sebaz07.github.io/Trash-APP---Project/

## Abrir el prototipo (sin instalar nada)

El repositorio incluye la versión compilada en `dist/app.js`:

1. Clona el repositorio: `git clone https://github.com/sebaz07/Trash-APP---Project.git`
2. Abre `index.html` en un navegador moderno.

Opcional, con servidor local: `python -m http.server 8000` y visita `http://localhost:8000`.

## Compilar y probar el código fuente

Requisitos: Node.js 18 o superior.

```bash
npm install        # instala TypeScript y esbuild (solo desarrollo)
npm run build      # verifica tipos y genera dist/app.js desde src/
npm test           # ejecuta las 14 pruebas unitarias del modelo
```

## Estructura

```text
index.html, styles.css        Interfaz (pantallas de la Actividad 4 con el diseño de Lovable)
assets/                       Logo, ilustración del inicio y canecas (SVG)
fonts/                        Tipografía Figtree (SIL OFL 1.1)
src/modelo/                   Clases del dominio: Zona, Horario, Aviso (+ subclases), RutaSimulada, EstadoDato
src/servicios/                CatalogoRecoleccion (reglas aviso–zona–horario), RegistroLecturas y NotasPrueba
src/datos/                    Datos ficticios de la demostración
src/vista/                    Vista (abstracta), una clase por pantalla, Componentes, Iconos y Notificador
src/app/                      AplicacionRastreaTuBasura (controlador) y main.ts (punto de entrada)
tests/                        Pruebas unitarias (node:test)
dist/app.js                   Código compilado que carga index.html
docs/                         Documentos de las Actividades 2, 4 y 6
legado/                       JavaScript original de la Actividad 4, como referencia
```

## Funciones

- Selección entre tres sectores ficticios y actualización del horario de muestra.
- Cada horario indica su **estado del dato**: programado, simulado o confirmado (este último reservado para datos del prestador).
- Avisos relacionados con su zona; los cambios y retrasos señalan el **horario afectado** dentro del calendario.
- Filtro de avisos por tipo, detalle con zona y horario afectado.
- Ruta esquemática con avance y reinicio de la ubicación simulada.
- Bandeja de notificaciones con marca de lectura guardada solo en este navegador.
- Diseño adaptable a escritorio y móvil.
- Guía del código de colores de canecas en Colombia (blanco, negro y verde).
- Pantalla Alcance y pruebas con notas de la revisión de comprensión.

## Diseño visual

La interfaz sigue el diseño aprobado en Lovable en la Actividad 4 (https://ready-made-dreamspace.lovable.app/): verde bosque como color principal, dorado para todo lo que es demostración o simulado, tarjetas blancas con sombra suave y tipografía Figtree. Se agregaron:

- logo propio y una ilustración del camión recolector (`assets/`, SVG hechos para el proyecto);
- canecas con el código de colores colombiano (Resolución 2184 de 2019);
- íconos Lucide (licencia ISC) guardados como trazos SVG en `src/vista/Iconos.ts`;
- la pantalla **Alcance y pruebas**, con las condiciones de la revisión de comprensión (CA-06) y un campo de observaciones que se guarda en el navegador.

La fuente viene en `fonts/`, así que la app se ve igual sin internet.

## Publicación

La app se publica con GitHub Pages desde la rama `main` (carpeta raíz). Como `dist/app.js` está en el repositorio, no hace falta compilar en el servidor.

## Límites

No implementa GPS real, mapas geográficos, rutas operativas, horarios oficiales, cuentas, backend, mensajería ni notificaciones push. La ubicación es una animación de puntos de ejemplo y se identifica en pantalla como simulada.
