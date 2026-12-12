# RastreaTuBasura — prototipo académico (v2.0, TypeScript)

Prototipo web para consultar horarios de demostración, avisos y una ruta simulada de recolección de residuos. Los datos, sectores, fechas y posiciones son **ficticios**; no corresponde a un prestador oficial.

- **Actividad 4:** prototipo funcional en HTML, CSS y JavaScript (`legado/app_prototipo_act4.js`).
- **Actividad 6:** transcripción a **TypeScript orientado a objetos** (`src/`), con la misma interfaz.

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
npm test           # ejecuta las 12 pruebas unitarias del modelo
```

## Estructura

```text
index.html, styles.css        Interfaz (diseño de la Actividad 4)
src/modelo/                   Clases del dominio: Zona, Horario, Aviso (+ subclases), RutaSimulada, EstadoDato
src/servicios/                CatalogoRecoleccion (reglas aviso–zona–horario), RegistroLecturas (almacenamiento)
src/datos/                    Datos ficticios de la demostración
src/vista/                    Vista (abstracta) y una clase por pantalla; Notificador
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

## Límites

No implementa GPS real, mapas geográficos, rutas operativas, horarios oficiales, cuentas, backend, mensajería ni notificaciones push. La ubicación es una animación de puntos de ejemplo y se identifica en pantalla como simulada.
