import { Aviso, TipoAviso } from '../modelo/Aviso';
import { Horario } from '../modelo/Horario';
import { Zona } from '../modelo/Zona';

export type FiltroAviso = TipoAviso | 'todos';

/**
 * Punto único de acceso a zonas, horarios y avisos.
 * Aplica las reglas de relación aviso–zona–horario definidas en el modelo.
 */
export class CatalogoRecoleccion {
  readonly #zonas: Map<string, Zona>;
  readonly #avisos: Aviso[];

  constructor(zonas: Zona[], avisos: Aviso[]) {
    this.#zonas = new Map(zonas.map((z) => [z.id, z]));
    this.#avisos = [...avisos];
    for (const aviso of avisos) {
      for (const id of aviso.zonas) {
        if (id !== '*' && !this.#zonas.has(id)) {
          throw new Error(`El aviso ${aviso.id} referencia una zona inexistente: ${id}`);
        }
      }
    }
  }

  get zonas(): readonly Zona[] { return [...this.#zonas.values()]; }
  get avisos(): readonly Aviso[] { return [...this.#avisos]; }

  /** Devuelve la zona pedida o la primera si el identificador no existe. */
  zona(id: string): Zona {
    return this.#zonas.get(id) ?? this.zonas[0];
  }

  existeZona(id: string): boolean { return this.#zonas.has(id); }

  aviso(id: string): Aviso | undefined {
    return this.#avisos.find((a) => a.id === id);
  }

  /** Avisos visibles para una zona, opcionalmente filtrados por tipo (HU-03). */
  avisosDe(idZona: string, filtro: FiltroAviso = 'todos'): Aviso[] {
    return this.#avisos.filter((a) => a.aplicaA(idZona) && (filtro === 'todos' || a.tipo === filtro));
  }

  /** Avisos que modifican un horario concreto de una zona. */
  avisosQueAfectan(idZona: string, horario: Horario): Aviso[] {
    return this.#avisos.filter((a) => a.afectaHorario(idZona, horario.dia));
  }

  /** Aviso más reciente para la zona (el primero de la lista de muestra). */
  avisoReciente(idZona: string): Aviso | undefined {
    return this.avisosDe(idZona)[0];
  }
}
