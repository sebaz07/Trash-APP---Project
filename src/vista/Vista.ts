/** Escapa texto antes de insertarlo como HTML. */
export function escaparHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

/**
 * Clase base de las pantallas. Cada vista conoce su sección del HTML
 * (id="view-<nombre>") y sabe dibujarse a partir del estado de la aplicación.
 */
export abstract class Vista {
  readonly nombre: string;
  protected readonly raiz: HTMLElement;

  protected constructor(nombre: string) {
    this.nombre = nombre;
    this.raiz = Vista.requerir<HTMLElement>(`#view-${nombre}`);
  }

  /** Busca un elemento obligatorio; falla con un mensaje claro si no existe. */
  static requerir<T extends Element>(selector: string, base: ParentNode = document): T {
    const el = base.querySelector<T>(selector);
    if (!el) throw new Error(`No se encontró el elemento ${selector} en index.html`);
    return el;
  }

  static todos<T extends Element>(selector: string, base: ParentNode = document): T[] {
    return [...base.querySelectorAll<T>(selector)];
  }

  activar(activa: boolean): void {
    this.raiz.classList.toggle('active', activa);
  }

  /** Dibuja la vista con el estado actual. */
  abstract renderizar(): void;
}
