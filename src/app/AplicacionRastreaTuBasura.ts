import { RutaSimulada } from '../modelo/RutaSimulada';
import { Zona } from '../modelo/Zona';
import { CatalogoRecoleccion, FiltroAviso } from '../servicios/CatalogoRecoleccion';
import { RegistroLecturas } from '../servicios/RegistroLecturas';
import { Notificador } from '../vista/Notificador';
import { Vista, escaparHtml as e } from '../vista/Vista';
import { ContextoVista, VistaAvisos, VistaHorarios, VistaInicio, VistaNotificaciones, VistaRuta } from '../vista/Vistas';

/**
 * Controlador principal: mantiene el estado (zona, filtro, ruta),
 * conecta los eventos del HTML con el modelo y pide a cada vista que se dibuje.
 */
export class AplicacionRastreaTuBasura implements ContextoVista {
  readonly catalogo: CatalogoRecoleccion;
  readonly lecturas: RegistroLecturas;
  readonly ruta: RutaSimulada;
  #zonaActual: string;
  readonly #notificador = new Notificador();
  readonly #inicio: VistaInicio;
  readonly #horarios: VistaHorarios;
  readonly #avisos: VistaAvisos;
  readonly #rutaVista: VistaRuta;
  readonly #notificaciones: VistaNotificaciones;
  readonly #vistas: Vista[];

  constructor(catalogo: CatalogoRecoleccion, lecturas: RegistroLecturas, ruta: RutaSimulada) {
    this.catalogo = catalogo;
    this.lecturas = lecturas;
    this.ruta = ruta;
    this.#zonaActual = catalogo.zonas[0].id;
    this.#inicio = new VistaInicio(this);
    this.#horarios = new VistaHorarios(this);
    this.#avisos = new VistaAvisos(this);
    this.#rutaVista = new VistaRuta(this);
    this.#notificaciones = new VistaNotificaciones(this);
    this.#vistas = [this.#inicio, this.#horarios, this.#avisos, this.#rutaVista, this.#notificaciones];
  }

  zonaActual(): Zona { return this.catalogo.zona(this.#zonaActual); }

  /** Conecta eventos y dibuja el estado inicial. */
  iniciar(): void {
    this.#conectarEventos();
    this.#renderizarTodo();
    const pedida = new URLSearchParams(location.search).get('view');
    if (pedida && this.#vistas.some((v) => v.nombre === pedida)) this.irA(pedida);
  }

  irA(nombre: string): void {
    for (const v of this.#vistas) v.activar(v.nombre === nombre);
    Vista.todos<HTMLElement>('.nav-link').forEach((b) => b.classList.toggle('active', b.dataset.view === nombre));
    if (nombre === 'notificaciones') this.#notificaciones.renderizar();
    Vista.requerir<HTMLElement>('#mainContent').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cambiarZona(id: string): void {
    this.#zonaActual = this.catalogo.existeZona(id) ? id : this.catalogo.zonas[0].id;
    for (const sel of Vista.todos<HTMLSelectElement>('#zoneSelect, #scheduleZoneSelect')) sel.value = this.#zonaActual;
    this.#renderizarTodo();
    this.#notificador.mostrar(`Zona de demostración: ${this.zonaActual().nombre}`);
  }

  filtrarAvisos(filtro: FiltroAviso): void {
    this.#avisos.filtro = filtro;
    this.#avisos.renderizar();
    this.#conectarTarjetasAviso();
  }

  abrirAviso(id: string): void {
    const aviso = this.catalogo.aviso(id);
    if (!aviso) return;
    this.lecturas.marcarLeido(id);
    const zonas = aviso.esGeneral() ? 'Todas las zonas de demostración' : aviso.zonas.map((z) => this.catalogo.zona(z).nombre).join(', ');
    const horario = aviso.diaAfectado ? ` · <strong>Horario afectado:</strong> ${e(aviso.diaAfectado)}` : '';
    Vista.requerir('#dialogContent').innerHTML =
      `<span class="dialog-meta">${e(aviso.etiqueta)} · ${e(aviso.fecha)} · Aviso de demostración</span>
       <h2 class="dialog-title">${e(aviso.titulo)}</h2><p class="dialog-body">${e(aviso.cuerpo)}</p>
       <p class="dialog-body"><strong>Zona:</strong> ${e(zonas)}${horario}. Este contenido es ficticio; consulta los canales oficiales para conocer información vigente.</p>`;
    Vista.requerir<HTMLDialogElement>('#noticeDialog').showModal();
    this.#actualizarIndicador();
  }

  avanzarRuta(): void {
    const reinicio = this.ruta.avanzar();
    this.#rutaVista.renderizar();
    this.#inicio.renderizar();
    this.#notificador.mostrar(reinicio ? 'Simulación reiniciada' : 'Ubicación de muestra actualizada');
  }

  marcarTodosLeidos(): void {
    this.lecturas.marcarTodos(this.catalogo.avisos.map((a) => a.id));
    this.#notificaciones.renderizar();
    this.#actualizarIndicador();
    this.#notificador.mostrar('Avisos marcados como revisados en este navegador');
  }

  #renderizarTodo(): void {
    for (const v of this.#vistas) v.renderizar();
    this.#conectarTarjetasAviso();
    this.#actualizarIndicador();
  }

  #actualizarIndicador(): void {
    const pendientes = this.lecturas.hayPendientes(this.catalogo.avisos.map((a) => a.id));
    Vista.requerir<HTMLElement>('#unreadDot').style.display = pendientes ? 'block' : 'none';
  }

  /** Las tarjetas se regeneran al filtrar o cambiar de zona; se reconectan aquí. */
  #conectarTarjetasAviso(): void {
    for (const el of Vista.todos<HTMLElement>('[data-notice]')) {
      el.onclick = () => this.abrirAviso(el.dataset.notice as string);
      el.onkeydown = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.abrirAviso(el.dataset.notice as string); }
      };
    }
  }

  #conectarEventos(): void {
    Vista.todos<HTMLElement>('.nav-link').forEach((b) => b.addEventListener('click', () => this.irA(b.dataset.view as string)));
    Vista.todos<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => this.irA(b.dataset.go as string)));
    for (const sel of Vista.todos<HTMLSelectElement>('#zoneSelect, #scheduleZoneSelect')) {
      sel.addEventListener('change', () => this.cambiarZona(sel.value));
    }
    Vista.todos<HTMLElement>('.filter-chip').forEach((b) => b.addEventListener('click', () => this.filtrarAvisos(b.dataset.filter as FiltroAviso)));
    Vista.requerir('#openLatestNotice').addEventListener('click', () => {
      const reciente = this.catalogo.avisoReciente(this.#zonaActual);
      if (reciente) this.abrirAviso(reciente.id);
    });
    Vista.requerir('#notificationsButton').addEventListener('click', () => this.irA('notificaciones'));
    Vista.requerir('#advanceRoute').addEventListener('click', () => this.avanzarRuta());
    Vista.requerir('#markAllRead').addEventListener('click', () => this.marcarTodosLeidos());
    const dialogo = Vista.requerir<HTMLDialogElement>('#noticeDialog');
    dialogo.addEventListener('click', (ev) => { if (ev.target === dialogo) dialogo.close(); });
  }
}
