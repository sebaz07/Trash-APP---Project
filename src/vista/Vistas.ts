import { Aviso } from '../modelo/Aviso';
import { ETIQUETAS_ESTADO, EstadoDato } from '../modelo/EstadoDato';
import { Horario } from '../modelo/Horario';
import { RutaSimulada } from '../modelo/RutaSimulada';
import { Zona } from '../modelo/Zona';
import { CatalogoRecoleccion, FiltroAviso } from '../servicios/CatalogoRecoleccion';
import { NotasPrueba, RegistroLecturas } from '../servicios/RegistroLecturas';
import { Iconos } from './Iconos';
import { Vista, escaparHtml as e } from './Vista';

/** Estado compartido que las vistas consultan para dibujarse. */
export interface ContextoVista {
  readonly catalogo: CatalogoRecoleccion;
  readonly lecturas: RegistroLecturas;
  readonly ruta: RutaSimulada;
  readonly notas: NotasPrueba;
  zonaActual(): Zona;
}

/** Piezas de interfaz reutilizadas por varias vistas. */
export class Componentes {
  static chipEstado(estado: EstadoDato): string {
    const info = ETIQUETAS_ESTADO[estado];
    return `<span class="estado-dato ${estado}" title="${e(info.descripcion)}">${e(info.etiqueta)}</span>`;
  }

  static etiquetaAviso(a: Aviso): string {
    return `<span class="tag ${a.tipo}">${Iconos.svg(a.icono)}${e(a.etiqueta)}</span>`;
  }

  /** Ícono según el tipo de residuo del horario. */
  static iconoResiduo(h: Horario): string {
    const t = h.tipoResiduo.toLowerCase();
    const nombre = t.includes('aprovechable') ? 'recycle' : t.includes('especial') ? 'sparkles' : 'leaf';
    return Iconos.svg(nombre);
  }

  static alcanceAviso(a: Aviso, catalogo: CatalogoRecoleccion): string {
    return a.esGeneral() ? 'Todas las zonas' : a.zonas.map((z) => catalogo.zona(z).nombre).join(', ');
  }
}

/* ------------------------------------------------------------------ Inicio */
export class VistaInicio extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('inicio'); this.#ctx = ctx; }

  override renderizar(): void {
    const zona = this.#ctx.zonaActual();
    const proximo = zona.proximoHorario();
    Vista.requerir('#nextZoneName').textContent = zona.nombre;
    Vista.requerir('#nextDay').textContent = proximo.resumen();
    Vista.requerir('#nextWaste').textContent = proximo.tipoResiduo;
    Vista.requerir('#nextWasteIcon').innerHTML = Componentes.iconoResiduo(proximo);
    Vista.requerir('#nextMeta').innerHTML = `Día ${e(proximo.fecha)} del mes de ejemplo ${Componentes.chipEstado(proximo.estado)}`;

    const reciente = this.#ctx.catalogo.avisoReciente(zona.id);
    Vista.requerir('#latestNotice').innerHTML = reciente
      ? `<button class="notice-mini" data-notice="${reciente.id}">
           <span class="row">${Componentes.etiquetaAviso(reciente)}<span>${e(reciente.fecha)}</span></span>
           <strong>${e(reciente.titulo)}</strong><p>${e(reciente.cuerpo)}</p><span class="more">Abrir detalle →</span></button>`
      : '<p class="muted small">No hay avisos para esta zona en la demostración.</p>';

    const ruta = this.#ctx.ruta;
    const p = ruta.puntoActual;
    Vista.requerir('#routeMiniName').textContent = p.lugar;
    Vista.requerir('#routeMiniMeta').innerHTML = `Hora simulada: <strong>${e(p.hora)}</strong> · Progreso ${ruta.posicion}/${ruta.totalPuntos}`;
    Vista.requerir<HTMLElement>('#routeMiniBar').style.width = `${ruta.porcentaje}%`;
  }
}

/* ---------------------------------------------------------------- Horarios */
export class VistaHorarios extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('horarios'); this.#ctx = ctx; }

  #fila(zona: Zona, h: Horario): string {
    const alertas = this.#ctx.catalogo.avisosQueAfectan(zona.id, h).map((a) =>
      `<button class="slot-alert ${a.tipo}" data-notice="${a.id}">${Iconos.svg(a.icono)}${e(a.etiqueta)}: ${e(a.titulo)}</button>`).join('');
    return `
      <li>
        <div class="day-chip"><small>${e(h.dia.slice(0, 3))}</small><strong>${e(h.fecha)}</strong></div>
        <div class="slot-main">
          <span class="slot-icon">${Componentes.iconoResiduo(h)}</span>
          <div><p class="slot-title">${e(h.dia)} · ${e(h.tipoResiduo)} ${Componentes.chipEstado(h.estado)}</p>
          <p class="slot-note">${e(h.nota)}</p>${alertas}</div>
        </div>
        <span class="slot-time">${e(h.hora)}</span>
      </li>`;
  }

  override renderizar(): void {
    const zona = this.#ctx.zonaActual();
    Vista.requerir('#scheduleZone').textContent = zona.nombre;
    Vista.requerir('#scheduleList').innerHTML = zona.horarios.map((h) => this.#fila(zona, h)).join('');
    Vista.requerir('#estadoLegend').innerHTML = (Object.values(EstadoDato) as EstadoDato[])
      .map((s) => `<div>${Componentes.chipEstado(s)}<span>${e(ETIQUETAS_ESTADO[s].descripcion)}</span></div>`).join('');
  }
}

/* ------------------------------------------------------------------ Avisos */
export class VistaAvisos extends Vista {
  readonly #ctx: ContextoVista;
  filtro: FiltroAviso = 'todos';
  constructor(ctx: ContextoVista) { super('avisos'); this.#ctx = ctx; }

  #tarjeta(a: Aviso): string {
    const leido = this.#ctx.lecturas.estaLeido(a.id);
    return `<li><button class="notice-card ${a.tipo}" data-notice="${a.id}" aria-label="Abrir aviso: ${e(a.titulo)}">
      <span class="notice-band"></span>
      <span class="notice-body">
        <span class="row">${Componentes.etiquetaAviso(a)}<span class="read-flag ${leido ? '' : 'nuevo'}">${leido ? '✓ Revisado' : '● Nuevo'}</span></span>
        <h3>${e(a.titulo)}</h3><span class="notice-date">${e(a.fecha)}</span>
        <p>${e(a.cuerpo)}</p>
        <span class="notice-foot"><span class="zone-pill">${Iconos.svg('map-pin')}${e(Componentes.alcanceAviso(a, this.#ctx.catalogo))}</span><span class="more">Leer detalle →</span></span>
      </span></button></li>`;
  }

  override renderizar(): void {
    const zona = this.#ctx.zonaActual();
    const visibles = this.#ctx.catalogo.avisosDe(zona.id, this.filtro);
    Vista.requerir('#noticeList').innerHTML = visibles.map((a) => this.#tarjeta(a)).join('')
      || `<li class="empty">${Iconos.svg('inbox')}<strong>No hay avisos de este tipo para ${e(zona.nombre)}.</strong><span>Prueba con otro filtro o cambia de zona.</span></li>`;
    Vista.requerir('#noticeCount').textContent = String(this.#ctx.catalogo.avisosDe(zona.id).length);
    Vista.todos<HTMLElement>('.chip[data-filter]').forEach((b) => {
      const activo = b.dataset.filter === this.filtro;
      b.classList.toggle('selected', activo);
      b.setAttribute('aria-pressed', String(activo));
    });
  }
}

/* -------------------------------------------------------------------- Ruta */
export class VistaRuta extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('rastreo'); this.#ctx = ctx; }

  /** Dibuja el mapa esquemático (coordenadas 0–100 × 0–75) con las paradas y el camión. */
  #mapa(ruta: RutaSimulada): string {
    const pts = ruta.puntos.map((p) => ({ ...p, y: p.y * 0.75 }));
    const camino = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
    const actual = pts[ruta.posicion - 1];
    const paradas = pts.map((p, i) => {
      const hecha = i < ruta.posicion;
      return `<g><circle cx="${p.x}" cy="${p.y}" r="2.6" fill="${hecha ? '#1c3b31' : '#fff'}" stroke="#1c3b31" stroke-width=".7"/>
        <text x="${p.x}" y="${p.y + 6.2}" text-anchor="middle" font-size="2.4" font-weight="700" fill="#1c3b31" stroke="#ffffff" stroke-width=".9" paint-order="stroke" stroke-linejoin="round">${i + 1}. ${e(p.lugar.replace('Cerca del ', ''))}</text></g>`;
    }).join('');
    return `<svg class="route-svg" viewBox="0 0 100 75" role="img" aria-label="Mapa esquemático. Vehículo de muestra en ${e(actual.lugar)}, parada ${ruta.posicion} de ${ruta.totalPuntos}.">
      <rect width="100" height="75" fill="#e9f3ee"/>
      <g fill="#dcebe3"><rect x="3" y="3" width="22" height="20" rx="2"/><rect x="33" y="3" width="30" height="20" rx="2"/><rect x="71" y="3" width="26" height="12" rx="2"/>
        <rect x="3" y="31" width="22" height="22" rx="2"/><rect x="71" y="31" width="26" height="22" rx="2"/><rect x="33" y="61" width="30" height="11" rx="2"/><rect x="71" y="61" width="26" height="11" rx="2"/></g>
      <rect x="33" y="31" width="30" height="22" rx="2" fill="#cfe5d6"/><circle cx="41" cy="38" r="3" fill="#a9d1b6"/><circle cx="55" cy="45" r="4" fill="#a9d1b6"/><circle cx="47" cy="47" r="2.4" fill="#a9d1b6"/>
      <rect x="3" y="61" width="22" height="11" rx="2" fill="#cfe5d6"/><circle cx="10" cy="66" r="2.6" fill="#a9d1b6"/><circle cx="18" cy="67" r="2" fill="#a9d1b6"/>
      <g stroke="#ffffff" stroke-width="4.5" fill="none"><path d="M0 27 H100"/><path d="M0 57 H100"/><path d="M29 0 V75"/><path d="M67 0 V75"/></g>
      <g stroke="#cfdcd5" stroke-width=".35" stroke-dasharray="1.4 1.4" fill="none"><path d="M0 27 H100"/><path d="M0 57 H100"/><path d="M29 0 V75"/><path d="M67 0 V75"/></g>
      <path d="${camino}" fill="none" stroke="#3f7a62" stroke-width="1.1" stroke-dasharray="2.4 1.8" stroke-linecap="round"/>
      ${paradas}
      <g class="truck" style="transform: translate(${actual.x}px, ${actual.y - 7}px)">
        <circle r="5.2" fill="#e0ad4b" stroke="#1c3b31" stroke-width=".7"/><circle r="7.5" fill="#e0ad4b" opacity=".25"/>
        <svg x="-3.2" y="-3.2" width="6.4" height="6.4" viewBox="0 0 24 24" fill="none" stroke="#1c3b31" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${Iconos.svg('truck').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      </g>
    </svg>`;
  }

  override renderizar(): void {
    const ruta = this.#ctx.ruta;
    const p = ruta.puntoActual;
    Vista.requerir('#routeMap').innerHTML = this.#mapa(ruta);
    Vista.requerir('#routePlace').textContent = p.lugar;
    Vista.requerir('#routeNext').textContent = p.siguiente;
    Vista.requerir('#routeTime').textContent = p.hora;
    Vista.requerir('#progressLabel').textContent = `${ruta.posicion}/${ruta.totalPuntos}`;
    Vista.requerir<HTMLElement>('#progressBar').style.width = `${ruta.porcentaje}%`;
    Vista.requerir('#routeState').textContent = ruta.finalizada ? 'Recorrido de muestra finalizado' : 'En recorrido (simulado)';
    Vista.requerir('#advanceRoute').innerHTML = ruta.finalizada
      ? `${Iconos.svg('rotate-ccw')}Reiniciar simulación` : `${Iconos.svg('step-forward')}Avanzar simulación`;
  }
}

/* ---------------------------------------------------------- Notificaciones */
export class VistaNotificaciones extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('notificaciones'); this.#ctx = ctx; }

  override renderizar(): void {
    const { catalogo, lecturas } = this.#ctx;
    const ids = catalogo.avisos.map((a) => a.id);
    const pendientes = lecturas.contarPendientes(ids);
    Vista.requerir('#notifIntro').textContent = pendientes === 1 ? '1 aviso nuevo en esta bandeja local.' : `${pendientes} avisos nuevos en esta bandeja local.`;
    Vista.requerir('#notificationPanel').innerHTML = catalogo.avisos.map((a) => {
      const leido = lecturas.estaLeido(a.id);
      return `<li><div><span class="row">${Componentes.etiquetaAviso(a)}<span>${e(a.fecha)}</span></span><strong>${e(a.titulo)}</strong></div>
        <span class="state-pill ${leido ? 'revisado' : 'nuevo'}">${leido ? '✓ Revisado' : '● Nuevo'}</span></li>`;
    }).join('');
    Vista.requerir<HTMLButtonElement>('#markAllRead').disabled = pendientes === 0;
  }
}

/* ------------------------------------------------------- Alcance y pruebas */
export class VistaAcerca extends Vista {
  readonly #ctx: ContextoVista;
  constructor(ctx: ContextoVista) { super('acerca'); this.#ctx = ctx; }

  override renderizar(): void {
    const campo = Vista.requerir<HTMLTextAreaElement>('#testNotes');
    if (document.activeElement !== campo) campo.value = this.#ctx.notas.leer();
  }
}
