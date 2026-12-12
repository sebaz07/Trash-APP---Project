import { RutaSimulada } from '../modelo/RutaSimulada';
import { Zona } from '../modelo/Zona';
import { CatalogoRecoleccion, FiltroAviso } from '../servicios/CatalogoRecoleccion';
import { NotasPrueba, RegistroLecturas } from '../servicios/RegistroLecturas';
import { Notificador } from '../vista/Notificador';
import { Iconos } from '../vista/Iconos';
import { Vista, escaparHtml as e } from '../vista/Vista';
import { Componentes, ContextoVista, VistaAcerca, VistaAvisos, VistaHorarios, VistaInicio, VistaNotificaciones, VistaRuta } from '../vista/Vistas';

/**
 * Controlador principal: mantiene el estado (zona, filtro, ruta),
 * conecta los eventos del HTML con el modelo y pide a cada vista que se dibuje.
 */
export class AplicacionRastreaTuBasura implements ContextoVista {
  readonly catalogo: CatalogoRecoleccion;
  readonly lecturas: RegistroLecturas;
  readonly ruta: RutaSimulada;
  readonly notas: NotasPrueba;
  #zonaActual: string;
  readonly #notificador = new Notificador();
  readonly #inicio: VistaInicio;
  readonly #horarios: VistaHorarios;
  readonly #avisos: VistaAvisos;
  readonly #rutaVista: VistaRuta;
  readonly #notificaciones: VistaNotificaciones;
  readonly #acerca: VistaAcerca;
  readonly #vistas: Vista[];

  constructor(catalogo: CatalogoRecoleccion, lecturas: RegistroLecturas, ruta: RutaSimulada, notas: NotasPrueba) {
    this.catalogo = catalogo;
    this.lecturas = lecturas;
    this.ruta = ruta;
    this.notas = notas;
    this.#zonaActual = catalogo.zonas[0].id;
    this.#inicio = new VistaInicio(this);
    this.#horarios = new VistaHorarios(this);
    this.#avisos = new VistaAvisos(this);
    this.#rutaVista = new VistaRuta(this);
    this.#notificaciones = new VistaNotificaciones(this);
    this.#acerca = new VistaAcerca(this);
    this.#vistas = [this.#inicio, this.#horarios, this.#avisos, this.#rutaVista, this.#notificaciones, this.#acerca];
  }

  zonaActual(): Zona { return this.catalogo.zona(this.#zonaActual); }

  /** Conecta eventos y dibuja el estado inicial. */
  iniciar(): void {
    Iconos.hidratar();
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
    Vista.requerir('#dialogContent').innerHTML =
      `<div class="dialog-tags">${Componentes.etiquetaAviso(aviso)}<span class="badge badge-gold">${Iconos.svg('shield-alert')}Aviso de demostración</span></div>
       <h2 class="dialog-title">${e(aviso.titulo)}</h2><p class="dialog-date">Fecha: ${e(aviso.fecha)}</p>
       <p class="dialog-body">${e(aviso.cuerpo)}</p>
       <dl class="dialog-facts"><div><dt>Zona</dt><dd>${e(Componentes.alcanceAviso(aviso, this.catalogo))}</dd></div>
         <div><dt>Horario afectado</dt><dd>${aviso.diaAfectado ? e(aviso.diaAfectado) : 'Ninguno'}</dd></div></dl>
       <p class="note">${Iconos.svg('triangle-alert')}Contenido ficticio. No proviene de ningún prestador oficial.</p>`;
    Vista.requerir<HTMLDialogElement>('#noticeDialog').showModal();
    this.#avisos.renderizar();
    this.#notificaciones.renderizar();
    this.#conectarTarjetasAviso();
    this.#actualizarIndicador();
  }

  avanzarRuta(): void {
    const reinicio = this.ruta.avanzar();
    this.#rutaVista.renderizar();
    this.#inicio.renderizar();
    this.#conectarTarjetasAviso();
    this.#notificador.mostrar(reinicio ? 'Simulación reiniciada' : 'Ubicación de muestra actualizada');
  }

  marcarTodosLeidos(): void {
    this.lecturas.marcarTodos(this.catalogo.avisos.map((a) => a.id));
    this.#notificaciones.renderizar();
    this.#avisos.renderizar();
    this.#conectarTarjetasAviso();
    this.#actualizarIndicador();
    this.#notificador.mostrar('Avisos marcados como revisados en este navegador');
  }

  reiniciarDemo(): void {
    this.lecturas.reiniciar();
    this.#renderizarTodo();
    this.#notificador.mostrar('Demo restablecida: los avisos vuelven a "Nuevo"');
  }

  guardarNotas(): void {
    this.notas.guardar(Vista.requerir<HTMLTextAreaElement>('#testNotes').value);
    this.#notificador.mostrar('Observaciones guardadas en este navegador');
  }

  #renderizarTodo(): void {
    for (const v of this.#vistas) v.renderizar();
    this.#conectarTarjetasAviso();
    this.#actualizarIndicador();
  }

  #actualizarIndicador(): void {
    const pendientes = this.lecturas.contarPendientes(this.catalogo.avisos.map((a) => a.id));
    const insignia = Vista.requerir<HTMLElement>('#unreadBadge');
    insignia.textContent = String(pendientes);
    insignia.hidden = pendientes === 0;
    Vista.requerir('#notificationsButton').setAttribute('aria-label', `Notificaciones de demostración, ${pendientes} nuevas`);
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
    Vista.todos<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', (ev) => { ev.preventDefault(); this.irA(b.dataset.go as string); }));
    for (const sel of Vista.todos<HTMLSelectElement>('#zoneSelect, #scheduleZoneSelect')) {
      sel.addEventListener('change', () => this.cambiarZona(sel.value));
    }
    Vista.todos<HTMLElement>('.chip[data-filter]').forEach((b) => b.addEventListener('click', () => this.filtrarAvisos(b.dataset.filter as FiltroAviso)));
    Vista.requerir('#notificationsButton').addEventListener('click', () => this.irA('notificaciones'));
    Vista.requerir('#advanceRoute').addEventListener('click', () => this.avanzarRuta());
    Vista.requerir('#markAllRead').addEventListener('click', () => this.marcarTodosLeidos());
    Vista.requerir('#resetDemo').addEventListener('click', () => this.reiniciarDemo());
    Vista.requerir('#saveNotes').addEventListener('click', () => this.guardarNotas());
    const dialogo = Vista.requerir<HTMLDialogElement>('#noticeDialog');
    dialogo.addEventListener('click', (ev) => { if (ev.target === dialogo) dialogo.close(); });
  }
}
