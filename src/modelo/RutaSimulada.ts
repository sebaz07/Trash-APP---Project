import { EstadoDato } from './EstadoDato';

/** Punto del recorrido de ejemplo, en porcentaje del mapa esquemático. */
export interface PuntoRuta {
  x: number;
  y: number;
  lugar: string;
  siguiente: string;
  hora: string;
}

/**
 * Recorrido simulado del vehículo (HU-04, CA-03).
 * La posición solo cambia cuando el usuario pulsa "Avanzar simulación";
 * no usa GPS ni envía datos a un servidor.
 */
export class RutaSimulada {
  readonly estado = EstadoDato.Simulado;
  readonly #puntos: PuntoRuta[];
  #indice = 0;

  constructor(puntos: PuntoRuta[]) {
    if (puntos.length < 2) {
      throw new Error('La ruta simulada necesita al menos dos puntos.');
    }
    this.#puntos = [...puntos];
  }

  get puntoActual(): PuntoRuta { return this.#puntos[this.#indice]; }
  /** Copia de los puntos del recorrido (solo lectura para la vista). */
  get puntos(): readonly PuntoRuta[] { return [...this.#puntos]; }
  get posicion(): number { return this.#indice + 1; }
  get totalPuntos(): number { return this.#puntos.length; }
  get finalizada(): boolean { return this.#indice === this.#puntos.length - 1; }
  /** Avance del recorrido entre 0 y 100. */
  get porcentaje(): number { return (this.posicion / this.totalPuntos) * 100; }

  /** Avanza al siguiente punto; al terminar, reinicia. Devuelve true si reinició. */
  avanzar(): boolean {
    if (this.finalizada) {
      this.#indice = 0;
      return true;
    }
    this.#indice += 1;
    return false;
  }
}
