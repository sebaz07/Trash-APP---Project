/**
 * Abstracción del almacenamiento: permite usar localStorage en el navegador
 * y una memoria simple en las pruebas automatizadas.
 */
export interface Almacenamiento {
  leer(clave: string): string | null;
  escribir(clave: string, valor: string): void;
}

export class AlmacenamientoNavegador implements Almacenamiento {
  leer(clave: string): string | null {
    try { return window.localStorage.getItem(clave); } catch { return null; }
  }
  escribir(clave: string, valor: string): void {
    try { window.localStorage.setItem(clave, valor); } catch { /* modo privado: se ignora */ }
  }
}

export class AlmacenamientoMemoria implements Almacenamiento {
  readonly #datos = new Map<string, string>();
  leer(clave: string): string | null { return this.#datos.get(clave) ?? null; }
  escribir(clave: string, valor: string): void { this.#datos.set(clave, valor); }
}

/**
 * Guarda qué avisos revisó el usuario en este navegador.
 * Usa la misma clave que el prototipo de la Actividad 4 para conservar el estado.
 */
export class RegistroLecturas {
  static readonly CLAVE = 'rtb-read-notices';
  readonly #almacen: Almacenamiento;
  readonly #leidos: Set<string>;

  constructor(almacen: Almacenamiento) {
    this.#almacen = almacen;
    this.#leidos = new Set(this.#cargar());
  }

  #cargar(): string[] {
    const crudo = this.#almacen.leer(RegistroLecturas.CLAVE);
    if (!crudo) return [];
    try {
      const datos: unknown = JSON.parse(crudo);
      return Array.isArray(datos) ? datos.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }

  #guardar(): void {
    this.#almacen.escribir(RegistroLecturas.CLAVE, JSON.stringify([...this.#leidos]));
  }

  estaLeido(idAviso: string): boolean { return this.#leidos.has(idAviso); }

  marcarLeido(idAviso: string): void {
    this.#leidos.add(idAviso);
    this.#guardar();
  }

  marcarTodos(ids: Iterable<string>): void {
    for (const id of ids) this.#leidos.add(id);
    this.#guardar();
  }

  hayPendientes(ids: Iterable<string>): boolean {
    for (const id of ids) if (!this.#leidos.has(id)) return true;
    return false;
  }

  /** Cuántos de los avisos indicados siguen sin revisar. */
  contarPendientes(ids: Iterable<string>): number {
    let n = 0;
    for (const id of ids) if (!this.#leidos.has(id)) n++;
    return n;
  }

  /** Restablece la demostración: todos los avisos vuelven a "Nuevo". */
  reiniciar(): void {
    this.#leidos.clear();
    this.#guardar();
  }
}

/**
 * Observaciones de la prueba exploratoria (CA-06), guardadas solo en este navegador.
 */
export class NotasPrueba {
  static readonly CLAVE = 'rtb-notes';
  readonly #almacen: Almacenamiento;

  constructor(almacen: Almacenamiento) { this.#almacen = almacen; }

  leer(): string { return this.#almacen.leer(NotasPrueba.CLAVE) ?? ''; }

  guardar(texto: string): void { this.#almacen.escribir(NotasPrueba.CLAVE, texto.trim()); }
}
