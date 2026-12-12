import { Aviso } from '../modelo/Aviso';
import { ETIQUETAS_ESTADO, EstadoDato } from '../modelo/EstadoDato';
import { Horario } from '../modelo/Horario';
import { RutaSimulada } from '../modelo/RutaSimulada';
import { Zona } from '../modelo/Zona';
import { CatalogoRecoleccion, FiltroAviso } from '../servicios/CatalogoRecoleccion';
import { RegistroLecturas } from '../servicios/RegistroLecturas';
import { Vista, escaparHtml as e } from './Vista';

/** Estado compartido que las vistas consultan para dibujarse. */
export interface ContextoVista {
  readonly catalogo: CatalogoRecoleccion;
  readonly lecturas: RegistroLecturas;
  readonly ruta: RutaSimulada;
  zonaActual(): Zona;
}

function chipEstado(estado: EstadoDato): string {
  const info = ETIQUETAS_ESTADO[estado];
  return `<span class="estado-dato ${estado}" title="${e(info.descripcion)}">${e(info.etiqueta)}</span>`;
}

/* ------------------------------------------------------------------ Inicio */
export class VistaInicio extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('inicio'); this.#ctx = ctx; }

  override renderizar(): void {
    const zona = this.#ctx.zonaActual();
    const proximo = zona.proximoHorario();
    Vista.requerir('#activeZoneLabel').textContent = `${zona.nombre} · Zona de demostración`;
    Vista.requerir('#nextService').textContent = proximo.resumen();
    Vista.requerir('#nextWaste').textContent = proximo.tipoResiduo;

    const reciente = this.#ctx.catalogo.avisoReciente(zona.id);
    Vista.requerir('#latestNoticeTitle').textContent = reciente?.titulo ?? 'Sin avisos para esta zona';
    Vista.requerir('#latestNoticeMeta').textContent = reciente ? `${reciente.etiqueta} · ${reciente.fecha}` : '';

    const ruta = this.#ctx.ruta;
    Vista.requerir('#trackerStatus').textContent = ruta.finalizada ? 'Recorrido de prueba finalizado' : 'Vehículo en recorrido';
    Vista.requerir('#trackerMeta').textContent = `Última actualización simulada · ${ruta.puntoActual.hora}`;
  }
}

/* ---------------------------------------------------------------- Horarios */
export class VistaHorarios extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('horarios'); this.#ctx = ctx; }

  #tarjeta(zona: Zona, h: Horario): string {
    const afectan = this.#ctx.catalogo.avisosQueAfectan(zona.id, h);
    const alerta = afectan.map((a) =>
      `<button class="schedule-alert ${a.tipo}" data-notice="${a.id}"><span aria-hidden="true">${a.icono}</span> ${e(a.etiqueta)}: ${e(a.titulo)}</button>`).join('');
    return `
      <article class="schedule-item">
        <div class="day-block"><strong>${e(h.fecha)}</strong><small>${e(h.dia)}</small></div>
        <div class="schedule-detail"><h3>${e(h.tipoResiduo)} ${chipEstado(h.estado)}</h3><p>${e(h.nota)}</p>${alerta}</div>
        <span class="schedule-time">◷ &nbsp;${e(h.hora)}</span>
      </article>`;
  }

  override renderizar(): void {
    const zona = this.#ctx.zonaActual();
    Vista.requerir('#scheduleZone').textContent = zona.nombre;
    Vista.requerir('#scheduleList').innerHTML = zona.horarios.map((h) => this.#tarjeta(zona, h)).join('');
    Vista.requerir('#estadoLegend').innerHTML = (Object.values(EstadoDato) as EstadoDato[])
      .map((s) => `<span>${chipEstado(s)} ${e(ETIQUETAS_ESTADO[s].descripcion)}</span>`).join('');
  }
}

/* ------------------------------------------------------------------ Avisos */
export class VistaAvisos extends Vista {
  readonly #ctx: ContextoVista;
  filtro: FiltroAviso = 'todos';
  constructor(ctx: ContextoVista) { super('avisos'); this.#ctx = ctx; }

  static tarjeta(a: Aviso): string {
    return `<article class="notice-card" tabindex="0" role="button" data-notice="${a.id}" aria-label="Abrir aviso: ${e(a.titulo)}">
      <span class="notice-symbol ${a.tipo}">${a.icono}</span><div><h3 class="notice-title">${e(a.titulo)}</h3><p class="notice-desc">${e(a.cuerpo)}</p></div>
      <div class="notice-meta"><span class="notice-type">${e(a.etiqueta)}</span><time class="notice-date">${e(a.fecha)}</time>
      <span class="notice-zone">${a.esGeneral() ? 'Todas las zonas' : 'Esta zona'}</span></div></article>`;
  }

  override renderizar(): void {
    const zona = this.#ctx.zonaActual();
    const visibles = this.#ctx.catalogo.avisosDe(zona.id, this.filtro);
    Vista.requerir('#noticeList').innerHTML = visibles.map((a) => VistaAvisos.tarjeta(a)).join('')
      || '<p>No hay avisos de este tipo para esta zona en la demostración.</p>';
    const total = this.#ctx.catalogo.avisosDe(zona.id).length;
    Vista.requerir('#noticeCount').textContent = String(total);
    Vista.requerir('.filter-chip[data-filter="todos"] span').textContent = String(total);
    Vista.todos<HTMLElement>('.filter-chip').forEach((b) => b.classList.toggle('selected', b.dataset.filter === this.filtro));
  }
}

/* -------------------------------------------------------------------- Ruta */
export class VistaRuta extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('rastreo'); this.#ctx = ctx; }

  override renderizar(): void {
    const ruta = this.#ctx.ruta;
    const p = ruta.puntoActual;
    const marcador = Vista.requerir<HTMLElement>('#vehicleMarker');
    marcador.style.left = `${p.x}%`;
    marcador.style.bottom = `${100 - p.y}%`;
    Vista.requerir('#mapZone').textContent = this.#ctx.zonaActual().nombre;
    Vista.requerir('#routePlace').textContent = p.lugar;
    Vista.requerir('#routeNext').textContent = p.siguiente;
    Vista.requerir('#routeTime').textContent = p.hora;
    Vista.requerir('#progressLabel').textContent = `${ruta.posicion} de ${ruta.totalPuntos}`;
    Vista.requerir<HTMLElement>('#progressBar').style.width = `${ruta.porcentaje}%`;
    Vista.requerir('#routeState').textContent = ruta.finalizada ? 'Recorrido de muestra finalizado' : 'En recorrido';
    Vista.requerir('#advanceRoute').innerHTML = ruta.finalizada ? 'Reiniciar simulación <span>↺</span>' : 'Avanzar simulación <span>→</span>';
  }
}

/* ---------------------------------------------------------- Notificaciones */
export class VistaNotificaciones extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('notificaciones'); this.#ctx = ctx; }

  override renderizar(): void {
    const { catalogo, lecturas } = this.#ctx;
    Vista.requerir('#notificationPanel').innerHTML = catalogo.avisos.map((a) => {
      const leido = lecturas.estaLeido(a.id);
      return `<article class="notification-item ${leido ? '' : 'unread'}"><span class="notice-symbol ${a.tipo}">${a.icono}</span>
        <div><strong>${e(a.titulo)}</strong><small>${e(a.etiqueta)} · ${e(a.fecha)} · Demostración</small></div>
        <span class="read-state">${leido ? 'Revisado' : 'Nuevo'}</span></article>`;
    }).join('');
  }
}
