<p align="center">
  <img src="assets/logo.svg" alt="Logo de RastreaTuBasura" width="84" />
</p>

<h1 align="center">RastreaTuBasura</h1>

<p align="center">
  Prototipo web para consultar horarios de recolección, avisos del servicio y una ruta simulada del vehículo.<br />
  Proyecto de software · Ingeniería de Software · Corporación Universitaria Iberoamericana · 2026
</p>

<p align="center">
  <a href="https://sebaz07.github.io/Trash-APP---Project/"><b>Abrir la app en línea</b></a> ·
  <a href="docs/Actividad06_EntregaFinal_RastreaTuBasura_JuanSebastianMartinez_v01.pdf">Documento final (Act. 6)</a> ·
  <a href="#documentos-del-proyecto">Todos los documentos</a>
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript&logoColor=white" />
  <img alt="Pruebas" src="https://img.shields.io/badge/pruebas-14%20aprobadas-3f7a62" />
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-publicado-1c3b31?logo=github" />
  <img alt="Demo académica" src="https://img.shields.io/badge/datos-ficticios-e0ad4b" />
</p>

> [!IMPORTANT]
> **Demostración académica.** Barrios, horarios, avisos y la ubicación del vehículo son inventados. La app no usa GPS, no tiene servidor y no envía SMS, correos, WhatsApp ni notificaciones push.

![Pantalla de inicio de RastreaTuBasura](docs/img/inicio.png)

## Qué hace

| Pantalla | Para qué sirve |
|---|---|
| **Inicio** | Elegir el sector y ver la próxima recolección, el aviso más reciente y el estado de la ruta. Incluye la guía de canecas blanca, negra y verde (Resolución 2184 de 2019). |
| **Horarios** | Calendario semanal por sector. Cada franja indica si el dato es *programado*, *simulado* o *confirmado*, y muestra los avisos que la afectan. |
| **Avisos** | Novedades filtrables por tipo (cambios, retrasos, informativos), con zona, fecha y detalle. |
| **Ruta simulada** | Mapa esquemático con paradas numeradas. El vehículo avanza solo con el botón de demostración. |
| **Notificaciones** | Bandeja local con avisos nuevos y revisados; se puede restablecer la demo. |
| **Alcance y pruebas** | Requisitos, restricciones, riesgos y la guía de la revisión de comprensión (CA-06), con notas guardadas en el navegador. |

<table>
  <tr>
    <td><img src="docs/img/horarios.png" alt="Horarios por sector con estado del dato" /></td>
    <td><img src="docs/img/avisos.png" alt="Avisos filtrables por tipo" /></td>
  </tr>
  <tr>
    <td><img src="docs/img/ruta.png" alt="Ruta simulada en mapa esquemático" /></td>
    <td align="center"><img src="docs/img/movil.png" alt="Vista en el teléfono" width="260" /></td>
  </tr>
</table>

## Documentos del proyecto

| Actividad | Documento | Contenido |
|---|---|---|
| Act. 2 · Formulación | [Planificación del proyecto (PDF)](docs/Actividad02_Planificacion_RastreaTuBasura_JuanSebastianMartinez_v03.pdf) | Problema, objetivos, alcance, criterios CA-01 a CA-06, EDT, riesgos, cronograma y presupuesto. |
| Act. 4 · Prototipo | [Diseño del prototipo (PDF)](docs/Actividad04_Prototipo_RastreaTuBasura_JuanSebastianMartinez_v06.pdf) | Historias HU-01 a HU-05, prototipo funcional y diseño en [Lovable](https://ready-made-dreamspace.lovable.app/). |
| Act. 6 · Entrega final | [Entrega final y manual técnico (PDF)](docs/Actividad06_EntregaFinal_RastreaTuBasura_JuanSebastianMartinez_v01.pdf) | Transcripción a TypeScript orientado a objetos, diagrama de clases, reglas de negocio, manual técnico y pruebas. |

Seguimiento del trabajo: [tablero en GitHub Projects](https://github.com/users/sebaz07/projects/5).

## Diseño orientado a objetos

El código del prototipo de la Act. 4 (un solo archivo JavaScript, conservado en [`legado/`](legado/app_prototipo_act4.js)) se reescribió en TypeScript con clases. El modelo y los servicios no dependen del navegador, por eso se prueban con Node.

![Diagrama de clases](docs/img/diagrama_clases.png)

| Principio | Dónde se aplica |
|---|---|
| Abstracción | `Aviso`, `Vista` (clases abstractas) e interfaz `Almacenamiento` |
| Encapsulamiento | Campos privados `#` en `Zona`, `RutaSimulada`, `RegistroLecturas`, `CatalogoRecoleccion` |
| Herencia | `AvisoInformativo`, `AvisoCambioHorario`, `AvisoRetraso` → `Aviso`; seis vistas → `Vista` |
| Polimorfismo | `tipo`, `etiqueta` e `icono` de cada aviso; `renderizar()` de cada vista |

Reglas de negocio principales:

1. Un aviso se muestra en una zona si la incluye o si es general (`*`).
2. Un aviso afecta un horario si aplica a la zona y su `diaAfectado` coincide con el día de la franja.
3. El catálogo rechaza avisos con zonas inexistentes, y un cambio de horario no se puede crear sin día afectado.
4. Todo horario nace *programado*; la ruta siempre es *simulada*; *confirmado* queda reservado para datos del prestador.

## Cómo usarlo

**Sin instalar nada:** abre [la versión en línea](https://sebaz07.github.io/Trash-APP---Project/) o descarga el repositorio y abre `index.html`. El código compilado (`dist/app.js`), la tipografía y las imágenes vienen incluidos, así que funciona sin internet.

**Para compilar y probar** (Node.js 18 o superior):

```bash
git clone https://github.com/sebaz07/Trash-APP---Project.git
cd Trash-APP---Project
npm install        # TypeScript y esbuild (solo desarrollo)
npm run build      # verifica tipos en modo estricto y genera dist/app.js
npm test           # ejecuta las 14 pruebas unitarias del modelo
npm start          # compila y sirve en http://localhost:8000 (requiere Python)
```

## Estructura

```text
index.html, styles.css        Interfaz (pantallas de la Act. 4 con el diseño de Lovable)
assets/                       Logo, ilustración del inicio y canecas (SVG propios)
fonts/                        Tipografía Figtree (SIL OFL 1.1)
src/modelo/                   EstadoDato, Horario, Zona, Aviso (+3 subclases), RutaSimulada
src/servicios/                CatalogoRecoleccion, RegistroLecturas, NotasPrueba, Almacenamiento
src/datos/                    DatosDemostracion (datos ficticios)
src/vista/                    Vista (abstracta), una clase por pantalla, Componentes, Iconos, Notificador
src/app/                      AplicacionRastreaTuBasura (controlador) y main.ts
tests/modelo.test.ts          14 pruebas unitarias (node:test)
dist/app.js                   Código compilado que carga index.html
docs/                         Documentos de las Actividades 2, 4 y 6, y capturas
legado/                       JavaScript original de la Actividad 4
```

## Mantenimiento

- **Agregar una zona:** crear `new Zona(id, nombre, [horarios])` en `src/datos/DatosDemostracion.ts` y añadir su opción en los dos selectores de `index.html`.
- **Agregar un aviso:** instanciar la subclase adecuada con sus zonas y, si cambia una franja, `diaAfectado`. El catálogo valida que las zonas existan.
- **Nuevo tipo de aviso:** crear una subclase de `Aviso` que implemente `tipo`, `etiqueta` e `icono`, y su botón de filtro.
- **Datos reales:** reemplazar `DatosDemostracion` por un servicio que lea los datos del prestador y marque los horarios verificados como `EstadoDato.Confirmado`.

## Límites conocidos

- La revisión de comprensión con residentes (CA-06) está diseñada pero no se ha realizado.
- La zona piloto real no está definida; los tres sectores son ficticios.
- El mapa es un esquema dibujado, no un mapa geográfico.

## Créditos

- Autor: **Juan Sebastián Martínez Cabezas** · Proyecto de software, docente Ana Mosquera.
- Diseño de referencia: prototipo de la Act. 4 hecho en [Lovable](https://ready-made-dreamspace.lovable.app/).
- Íconos: [Lucide](https://lucide.dev) (licencia ISC). Tipografía: [Figtree](https://fonts.google.com/specimen/Figtree) (SIL OFL 1.1).
- Desarrollo asistido por Claude (Anthropic); el detalle y la verificación están en la declaración de uso de IA del documento final.
