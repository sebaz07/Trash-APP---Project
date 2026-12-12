import { Vista } from './Vista';

/** Mensaje breve ("toast") en la parte inferior de la pantalla. */
export class Notificador {
  readonly #elemento = Vista.requerir<HTMLElement>('#toast');
  #temporizador: number | undefined;

  mostrar(mensaje: string, duracionMs = 2200): void {
    this.#elemento.textContent = mensaje;
    this.#elemento.classList.add('show');
    window.clearTimeout(this.#temporizador);
    this.#temporizador = window.setTimeout(() => this.#elemento.classList.remove('show'), duracionMs);
  }
}
