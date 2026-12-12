import { EstadoDato } from './EstadoDato';

/** Datos necesarios para construir un horario de recolección. */
export interface DatosHorario {
  dia: string;
  fecha: string;
  tipoResiduo: string;
  hora: string;
  nota: string;
  estado?: EstadoDato;
}

/**
 * Franja de recolección de una zona: día, hora y tipo de residuo.
 * Es inmutable: una vez creado, sus datos solo se leen.
 */
export class Horario {
  readonly dia: string;
  readonly fecha: string;
  readonly tipoResiduo: string;
  readonly hora: string;
  readonly nota: string;
  readonly estado: EstadoDato;

  constructor(datos: DatosHorario) {
    if (!datos.dia.trim() || !datos.hora.trim()) {
      throw new Error('Un horario requiere día y hora.');
    }
    this.dia = datos.dia;
    this.fecha = datos.fecha;
    this.tipoResiduo = datos.tipoResiduo;
    this.hora = datos.hora;
    this.nota = datos.nota;
    this.estado = datos.estado ?? EstadoDato.Programado;
  }

  /** Texto corto usado en la tarjeta "Próxima recolección". */
  resumen(): string {
    return `${this.dia} · ${this.hora}`;
  }
}
