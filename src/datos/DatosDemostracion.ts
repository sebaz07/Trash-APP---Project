import { AvisoCambioHorario, AvisoInformativo, AvisoRetraso, TODAS_LAS_ZONAS } from '../modelo/Aviso';
import { Horario } from '../modelo/Horario';
import { PuntoRuta, RutaSimulada } from '../modelo/RutaSimulada';
import { Zona } from '../modelo/Zona';
import { CatalogoRecoleccion } from '../servicios/CatalogoRecoleccion';

/**
 * Datos ficticios de la demostración (los mismos de la Actividad 4).
 * Ningún sector, fecha, aviso o punto corresponde a un servicio real.
 */
export function crearCatalogoDemostracion(): CatalogoRecoleccion {
  const zonas = [
    new Zona('norte', 'Sector Norte', [
      new Horario({ dia: 'Lunes', fecha: '04', tipoResiduo: 'Ordinarios y orgánicos', hora: '7:00 a. m.', nota: 'Saca tus residuos cerca del inicio de la franja.' }),
      new Horario({ dia: 'Miércoles', fecha: '06', tipoResiduo: 'Material aprovechable', hora: '7:30 a. m.', nota: 'Enjuaga y separa los envases reciclables.' }),
      new Horario({ dia: 'Viernes', fecha: '08', tipoResiduo: 'Ordinarios y orgánicos', hora: '7:00 a. m.', nota: 'Horario de ejemplo para la zona seleccionada.' }),
    ]),
    new Zona('centro', 'Sector Centro', [
      new Horario({ dia: 'Martes', fecha: '05', tipoResiduo: 'Ordinarios y orgánicos', hora: '6:30 a. m.', nota: 'Horario simulado de la ruta del centro.' }),
      new Horario({ dia: 'Jueves', fecha: '07', tipoResiduo: 'Material aprovechable', hora: '7:00 a. m.', nota: 'Separa cartón, plástico, vidrio y metal limpios.' }),
      new Horario({ dia: 'Sábado', fecha: '09', tipoResiduo: 'Ordinarios y orgánicos', hora: '7:30 a. m.', nota: 'Ejemplo para revisar la pantalla de calendario.' }),
    ]),
    new Zona('sur', 'Sector Sur', [
      new Horario({ dia: 'Lunes', fecha: '04', tipoResiduo: 'Material aprovechable', hora: '8:00 a. m.', nota: 'Contenido ficticio de la demostración.' }),
      new Horario({ dia: 'Jueves', fecha: '07', tipoResiduo: 'Ordinarios y orgánicos', hora: '6:45 a. m.', nota: 'Saca tus residuos cerca de la franja indicada.' }),
      new Horario({ dia: 'Sábado', fecha: '09', tipoResiduo: 'Residuos especiales · jornada de muestra', hora: '9:00 a. m.', nota: 'No representa una jornada real ni un servicio disponible.' }),
    ]),
  ];

  const avisos = [
    new AvisoInformativo({
      id: 'n1', titulo: 'Jornada de recolección de prueba', fecha: '2 nov 2026', zonas: [TODAS_LAS_ZONAS],
      cuerpo: 'Este mensaje de ejemplo permite comprobar cómo se presenta una novedad. No corresponde a una jornada real y no reemplaza la información del prestador del servicio.',
    }),
    new AvisoCambioHorario({
      id: 'n2', titulo: 'Ajuste de horario en Sector Centro', fecha: '3 nov 2026', zonas: ['centro'], diaAfectado: 'Jueves',
      cuerpo: 'En este caso de demostración, el horario de la ruta del Sector Centro cambia de forma temporal. Revisa el calendario de muestra para observar cómo se comunicaría el cambio. Los datos no son oficiales.',
    }),
    new AvisoRetraso({
      id: 'n3', titulo: 'Demora simulada en la ruta del Sector Norte', fecha: '4 nov 2026', zonas: ['norte'], diaAfectado: 'Lunes',
      cuerpo: 'Ejemplo de aviso de retraso para evaluar el tipo, la fecha y el contenido del mensaje. No se está reportando un vehículo real ni una demora efectiva.',
    }),
  ];
  return new CatalogoRecoleccion(zonas, avisos);
}

export const PUNTOS_RUTA_DEMO: PuntoRuta[] = [
  { x: 16, y: 76, lugar: 'Cerca del Parque de muestra', siguiente: 'Cruce de la Calle 2', hora: '8:30 a. m.' },
  { x: 51, y: 47, lugar: 'Cruce de la Calle 2', siguiente: 'Esquina de la Carrera 3', hora: '8:42 a. m.' },
  { x: 82, y: 25, lugar: 'Esquina de la Carrera 3', siguiente: 'Fin del recorrido de ejemplo', hora: '8:55 a. m.' },
];

export function crearRutaDemostracion(): RutaSimulada {
  return new RutaSimulada(PUNTOS_RUTA_DEMO);
}
