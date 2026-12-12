import { Horario } from './Horario';

/** Sector de demostración con su calendario de recolección. */
export class Zona {
  readonly id: string;
  readonly nombre: string;
  readonly #horarios: Horario[];

  constructor(id: string, nombre: string, horarios: Horario[]) {
    if (horarios.length === 0) {
      throw new Error(`La zona ${nombre} debe tener al menos un horario.`);
    }
    this.id = id;
    this.nombre = nombre;
    this.#horarios = [...horarios];
  }

  /** Copia de los horarios, para que nadie modifique la lista interna. */
  get horarios(): readonly Horario[] {
    return [...this.#horarios];
  }

  /** Primer horario del calendario de muestra (CA-01). */
  proximoHorario(): Horario {
    return this.#horarios[0];
  }

  /** Busca el horario de un día; devuelve undefined si la zona no recoge ese día. */
  horarioDelDia(dia: string): Horario | undefined {
    return this.#horarios.find((h) => h.dia === dia);
  }
}
