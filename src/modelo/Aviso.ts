/** Tipos de aviso que maneja el prototipo (filtros de la vista Avisos). */
export type TipoAviso = 'informativo' | 'cambio' | 'retraso';

/** Identificador especial para avisos que aplican a todas las zonas. */
export const TODAS_LAS_ZONAS = '*';

export interface DatosAviso {
  id: string;
  titulo: string;
  fecha: string;
  cuerpo: string;
  /** Zonas a las que aplica el aviso. Use TODAS_LAS_ZONAS para un aviso general. */
  zonas: string[];
  /** Día del horario afectado, si el aviso modifica una franja concreta. */
  diaAfectado?: string;
}

/**
 * Clase base abstracta de todos los avisos.
 * Define la regla que relaciona un aviso con una zona y un horario:
 *  - un aviso aplica a una zona si está en su lista o si es general;
 *  - afecta un horario si además coincide el día indicado en diaAfectado.
 * Cada subclase define su tipo, etiqueta e ícono (polimorfismo).
 */
export abstract class Aviso {
  readonly id: string;
  readonly titulo: string;
  readonly fecha: string;
  readonly cuerpo: string;
  readonly zonas: readonly string[];
  readonly diaAfectado?: string;

  protected constructor(datos: DatosAviso) {
    if (datos.zonas.length === 0) {
      throw new Error(`El aviso ${datos.id} debe indicar al menos una zona.`);
    }
    this.id = datos.id;
    this.titulo = datos.titulo;
    this.fecha = datos.fecha;
    this.cuerpo = datos.cuerpo;
    this.zonas = [...datos.zonas];
    this.diaAfectado = datos.diaAfectado;
  }

  abstract get tipo(): TipoAviso;
  abstract get etiqueta(): string;
  abstract get icono(): string;

  /** ¿El aviso debe mostrarse a quien consulta esta zona? */
  aplicaA(idZona: string): boolean {
    return this.zonas.includes(TODAS_LAS_ZONAS) || this.zonas.includes(idZona);
  }

  /** ¿El aviso modifica el horario de ese día en esa zona? */
  afectaHorario(idZona: string, dia: string): boolean {
    return this.diaAfectado !== undefined && this.diaAfectado === dia && this.aplicaA(idZona);
  }

  esGeneral(): boolean {
    return this.zonas.includes(TODAS_LAS_ZONAS);
  }
}

export class AvisoInformativo extends Aviso {
  constructor(datos: DatosAviso) { super(datos); }
  get tipo(): TipoAviso { return 'informativo'; }
  get etiqueta(): string { return 'Informativo'; }
  get icono(): string { return 'info'; }
}

export class AvisoCambioHorario extends Aviso {
  constructor(datos: DatosAviso) {
    if (!datos.diaAfectado) {
      throw new Error(`El cambio de horario ${datos.id} debe indicar el día afectado.`);
    }
    super(datos);
  }
  get tipo(): TipoAviso { return 'cambio'; }
  get etiqueta(): string { return 'Cambio de horario'; }
  get icono(): string { return 'refresh-cw'; }
}

export class AvisoRetraso extends Aviso {
  constructor(datos: DatosAviso) { super(datos); }
  get tipo(): TipoAviso { return 'retraso'; }
  get etiqueta(): string { return 'Retraso'; }
  get icono(): string { return 'clock'; }
}
