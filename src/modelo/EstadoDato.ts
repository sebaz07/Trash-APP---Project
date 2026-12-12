/**
 * Estado de veracidad de un dato mostrado en la interfaz.
 * Responde a la regla de la Actividad 2: cada dato debe indicar si es
 * programado, simulado o confirmado, para evitar interpretaciones incorrectas.
 */
export enum EstadoDato {
  /** Calendario regular de muestra; no ha sido verificado por un prestador. */
  Programado = 'programado',
  /** Valor generado por el prototipo (por ejemplo, la posición del vehículo). */
  Simulado = 'simulado',
  /** Dato verificado por el prestador del servicio. No se usa en la demostración. */
  Confirmado = 'confirmado',
}

/** Texto y descripción que la interfaz muestra para cada estado. */
export const ETIQUETAS_ESTADO: Readonly<Record<EstadoDato, { etiqueta: string; descripcion: string }>> = {
  [EstadoDato.Programado]: {
    etiqueta: 'Programado',
    descripcion: 'Calendario regular de muestra, sin verificación del prestador.',
  },
  [EstadoDato.Simulado]: {
    etiqueta: 'Simulado',
    descripcion: 'Generado por el prototipo; no corresponde a un vehículo ni a un GPS real.',
  },
  [EstadoDato.Confirmado]: {
    etiqueta: 'Confirmado',
    descripcion: 'Reservado para datos verificados por el prestador; no se usa en esta demostración.',
  },
};
