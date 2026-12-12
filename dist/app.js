"use strict";
(() => {
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

  // src/modelo/Aviso.ts
  var TODAS_LAS_ZONAS = "*";
  var Aviso = class {
    constructor(datos) {
      if (datos.zonas.length === 0) {
        throw new Error(`El aviso ${datos.id} debe indicar al menos una zona.`);
      }
      this.id = datos.id;
      this.titulo = datos.titulo;
      this.fecha = datos.fecha;
      this.cuerpo = datos.cuerpo;
      this.zonas = [...datos.zonas];
      this.diaAfectado = datos.diaAfectado;
    }
    /** ¿El aviso debe mostrarse a quien consulta esta zona? */
    aplicaA(idZona) {
      return this.zonas.includes(TODAS_LAS_ZONAS) || this.zonas.includes(idZona);
    }
    /** ¿El aviso modifica el horario de ese día en esa zona? */
    afectaHorario(idZona, dia) {
      return this.diaAfectado !== void 0 && this.diaAfectado === dia && this.aplicaA(idZona);
    }
    esGeneral() {
      return this.zonas.includes(TODAS_LAS_ZONAS);
    }
  };
  var AvisoInformativo = class extends Aviso {
    constructor(datos) {
      super(datos);
    }
    get tipo() {
      return "informativo";
    }
    get etiqueta() {
      return "Informativo";
    }
    get icono() {
      return "\u2726";
    }
  };
  var AvisoCambioHorario = class extends Aviso {
    constructor(datos) {
      if (!datos.diaAfectado) {
        throw new Error(`El cambio de horario ${datos.id} debe indicar el d\xEDa afectado.`);
      }
      super(datos);
    }
    get tipo() {
      return "cambio";
    }
    get etiqueta() {
      return "Cambio de horario";
    }
    get icono() {
      return "\u21BB";
    }
  };
  var AvisoRetraso = class extends Aviso {
    constructor(datos) {
      super(datos);
    }
    get tipo() {
      return "retraso";
    }
    get etiqueta() {
      return "Retraso";
    }
    get icono() {
      return "\u25F7";
    }
  };

  // src/modelo/EstadoDato.ts
  var EstadoDato = /* @__PURE__ */ ((EstadoDato2) => {
    EstadoDato2["Programado"] = "programado";
    EstadoDato2["Simulado"] = "simulado";
    EstadoDato2["Confirmado"] = "confirmado";
    return EstadoDato2;
  })(EstadoDato || {});
  var ETIQUETAS_ESTADO = {
    ["programado" /* Programado */]: {
      etiqueta: "Programado",
      descripcion: "Calendario regular de muestra, sin verificaci\xF3n del prestador."
    },
    ["simulado" /* Simulado */]: {
      etiqueta: "Simulado",
      descripcion: "Generado por el prototipo; no corresponde a un veh\xEDculo ni a un GPS real."
    },
    ["confirmado" /* Confirmado */]: {
      etiqueta: "Confirmado",
      descripcion: "Reservado para datos verificados por el prestador; no se usa en esta demostraci\xF3n."
    }
  };

  // src/modelo/Horario.ts
  var Horario = class {
    constructor(datos) {
      if (!datos.dia.trim() || !datos.hora.trim()) {
        throw new Error("Un horario requiere d\xEDa y hora.");
      }
      this.dia = datos.dia;
      this.fecha = datos.fecha;
      this.tipoResiduo = datos.tipoResiduo;
      this.hora = datos.hora;
      this.nota = datos.nota;
      this.estado = datos.estado ?? "programado" /* Programado */;
    }
    /** Texto corto usado en la tarjeta "Próxima recolección". */
    resumen() {
      return `${this.dia} \xB7 ${this.hora}`;
    }
  };

  // src/modelo/RutaSimulada.ts
  var _puntos, _indice;
  var RutaSimulada = class {
    constructor(puntos) {
      this.estado = "simulado" /* Simulado */;
      __privateAdd(this, _puntos);
      __privateAdd(this, _indice, 0);
      if (puntos.length < 2) {
        throw new Error("La ruta simulada necesita al menos dos puntos.");
      }
      __privateSet(this, _puntos, [...puntos]);
    }
    get puntoActual() {
      return __privateGet(this, _puntos)[__privateGet(this, _indice)];
    }
    get posicion() {
      return __privateGet(this, _indice) + 1;
    }
    get totalPuntos() {
      return __privateGet(this, _puntos).length;
    }
    get finalizada() {
      return __privateGet(this, _indice) === __privateGet(this, _puntos).length - 1;
    }
    /** Avance del recorrido entre 0 y 100. */
    get porcentaje() {
      return this.posicion / this.totalPuntos * 100;
    }
    /** Avanza al siguiente punto; al terminar, reinicia. Devuelve true si reinició. */
    avanzar() {
      if (this.finalizada) {
        __privateSet(this, _indice, 0);
        return true;
      }
      __privateSet(this, _indice, __privateGet(this, _indice) + 1);
      return false;
    }
  };
  _puntos = new WeakMap();
  _indice = new WeakMap();

  // src/modelo/Zona.ts
  var _horarios;
  var Zona = class {
    constructor(id, nombre, horarios) {
      __privateAdd(this, _horarios);
      if (horarios.length === 0) {
        throw new Error(`La zona ${nombre} debe tener al menos un horario.`);
      }
      this.id = id;
      this.nombre = nombre;
      __privateSet(this, _horarios, [...horarios]);
    }
    /** Copia de los horarios, para que nadie modifique la lista interna. */
    get horarios() {
      return [...__privateGet(this, _horarios)];
    }
    /** Primer horario del calendario de muestra (CA-01). */
    proximoHorario() {
      return __privateGet(this, _horarios)[0];
    }
    /** Busca el horario de un día; devuelve undefined si la zona no recoge ese día. */
    horarioDelDia(dia) {
      return __privateGet(this, _horarios).find((h) => h.dia === dia);
    }
  };
  _horarios = new WeakMap();

  // src/servicios/CatalogoRecoleccion.ts
  var _zonas, _avisos;
  var CatalogoRecoleccion = class {
    constructor(zonas, avisos) {
      __privateAdd(this, _zonas);
      __privateAdd(this, _avisos);
      __privateSet(this, _zonas, new Map(zonas.map((z) => [z.id, z])));
      __privateSet(this, _avisos, [...avisos]);
      for (const aviso of avisos) {
        for (const id of aviso.zonas) {
          if (id !== "*" && !__privateGet(this, _zonas).has(id)) {
            throw new Error(`El aviso ${aviso.id} referencia una zona inexistente: ${id}`);
          }
        }
      }
    }
    get zonas() {
      return [...__privateGet(this, _zonas).values()];
    }
    get avisos() {
      return [...__privateGet(this, _avisos)];
    }
    /** Devuelve la zona pedida o la primera si el identificador no existe. */
    zona(id) {
      return __privateGet(this, _zonas).get(id) ?? this.zonas[0];
    }
    existeZona(id) {
      return __privateGet(this, _zonas).has(id);
    }
    aviso(id) {
      return __privateGet(this, _avisos).find((a) => a.id === id);
    }
    /** Avisos visibles para una zona, opcionalmente filtrados por tipo (HU-03). */
    avisosDe(idZona, filtro = "todos") {
      return __privateGet(this, _avisos).filter((a) => a.aplicaA(idZona) && (filtro === "todos" || a.tipo === filtro));
    }
    /** Avisos que modifican un horario concreto de una zona. */
    avisosQueAfectan(idZona, horario) {
      return __privateGet(this, _avisos).filter((a) => a.afectaHorario(idZona, horario.dia));
    }
    /** Aviso más reciente para la zona (el primero de la lista de muestra). */
    avisoReciente(idZona) {
      return this.avisosDe(idZona)[0];
    }
  };
  _zonas = new WeakMap();
  _avisos = new WeakMap();

  // src/datos/DatosDemostracion.ts
  function crearCatalogoDemostracion() {
    const zonas = [
      new Zona("norte", "Sector Norte", [
        new Horario({ dia: "Lunes", fecha: "04", tipoResiduo: "Ordinarios y org\xE1nicos", hora: "7:00 a. m.", nota: "Saca tus residuos cerca del inicio de la franja." }),
        new Horario({ dia: "Mi\xE9rcoles", fecha: "06", tipoResiduo: "Material aprovechable", hora: "7:30 a. m.", nota: "Enjuaga y separa los envases reciclables." }),
        new Horario({ dia: "Viernes", fecha: "08", tipoResiduo: "Ordinarios y org\xE1nicos", hora: "7:00 a. m.", nota: "Horario de ejemplo para la zona seleccionada." })
      ]),
      new Zona("centro", "Sector Centro", [
        new Horario({ dia: "Martes", fecha: "05", tipoResiduo: "Ordinarios y org\xE1nicos", hora: "6:30 a. m.", nota: "Horario simulado de la ruta del centro." }),
        new Horario({ dia: "Jueves", fecha: "07", tipoResiduo: "Material aprovechable", hora: "7:00 a. m.", nota: "Separa cart\xF3n, pl\xE1stico, vidrio y metal limpios." }),
        new Horario({ dia: "S\xE1bado", fecha: "09", tipoResiduo: "Ordinarios y org\xE1nicos", hora: "7:30 a. m.", nota: "Ejemplo para revisar la pantalla de calendario." })
      ]),
      new Zona("sur", "Sector Sur", [
        new Horario({ dia: "Lunes", fecha: "04", tipoResiduo: "Material aprovechable", hora: "8:00 a. m.", nota: "Contenido ficticio de la demostraci\xF3n." }),
        new Horario({ dia: "Jueves", fecha: "07", tipoResiduo: "Ordinarios y org\xE1nicos", hora: "6:45 a. m.", nota: "Saca tus residuos cerca de la franja indicada." }),
        new Horario({ dia: "S\xE1bado", fecha: "09", tipoResiduo: "Residuos especiales \xB7 jornada de muestra", hora: "9:00 a. m.", nota: "No representa una jornada real ni un servicio disponible." })
      ])
    ];
    const avisos = [
      new AvisoInformativo({
        id: "n1",
        titulo: "Jornada de recolecci\xF3n de prueba",
        fecha: "2 nov 2026",
        zonas: [TODAS_LAS_ZONAS],
        cuerpo: "Este mensaje de ejemplo permite comprobar c\xF3mo se presenta una novedad. No corresponde a una jornada real y no reemplaza la informaci\xF3n del prestador del servicio."
      }),
      new AvisoCambioHorario({
        id: "n2",
        titulo: "Ajuste de horario en Sector Centro",
        fecha: "3 nov 2026",
        zonas: ["centro"],
        diaAfectado: "Jueves",
        cuerpo: "En este caso de demostraci\xF3n, el horario de la ruta del Sector Centro cambia de forma temporal. Revisa el calendario de muestra para observar c\xF3mo se comunicar\xEDa el cambio. Los datos no son oficiales."
      }),
      new AvisoRetraso({
        id: "n3",
        titulo: "Demora simulada en la ruta del Sector Norte",
        fecha: "4 nov 2026",
        zonas: ["norte"],
        diaAfectado: "Lunes",
        cuerpo: "Ejemplo de aviso de retraso para evaluar el tipo, la fecha y el contenido del mensaje. No se est\xE1 reportando un veh\xEDculo real ni una demora efectiva."
      })
    ];
    return new CatalogoRecoleccion(zonas, avisos);
  }
  var PUNTOS_RUTA_DEMO = [
    { x: 16, y: 76, lugar: "Cerca del Parque de muestra", siguiente: "Cruce de la Calle 2", hora: "8:30 a. m." },
    { x: 51, y: 47, lugar: "Cruce de la Calle 2", siguiente: "Esquina de la Carrera 3", hora: "8:42 a. m." },
    { x: 82, y: 25, lugar: "Esquina de la Carrera 3", siguiente: "Fin del recorrido de ejemplo", hora: "8:55 a. m." }
  ];
  function crearRutaDemostracion() {
    return new RutaSimulada(PUNTOS_RUTA_DEMO);
  }

  // src/servicios/RegistroLecturas.ts
  var AlmacenamientoNavegador = class {
    leer(clave) {
      try {
        return window.localStorage.getItem(clave);
      } catch {
        return null;
      }
    }
    escribir(clave, valor) {
      try {
        window.localStorage.setItem(clave, valor);
      } catch {
      }
    }
  };
  var _almacen, _leidos, _RegistroLecturas_instances, cargar_fn, guardar_fn;
  var _RegistroLecturas = class _RegistroLecturas {
    constructor(almacen) {
      __privateAdd(this, _RegistroLecturas_instances);
      __privateAdd(this, _almacen);
      __privateAdd(this, _leidos);
      __privateSet(this, _almacen, almacen);
      __privateSet(this, _leidos, new Set(__privateMethod(this, _RegistroLecturas_instances, cargar_fn).call(this)));
    }
    estaLeido(idAviso) {
      return __privateGet(this, _leidos).has(idAviso);
    }
    marcarLeido(idAviso) {
      __privateGet(this, _leidos).add(idAviso);
      __privateMethod(this, _RegistroLecturas_instances, guardar_fn).call(this);
    }
    marcarTodos(ids) {
      for (const id of ids) __privateGet(this, _leidos).add(id);
      __privateMethod(this, _RegistroLecturas_instances, guardar_fn).call(this);
    }
    hayPendientes(ids) {
      for (const id of ids) if (!__privateGet(this, _leidos).has(id)) return true;
      return false;
    }
  };
  _almacen = new WeakMap();
  _leidos = new WeakMap();
  _RegistroLecturas_instances = new WeakSet();
  cargar_fn = function() {
    const crudo = __privateGet(this, _almacen).leer(_RegistroLecturas.CLAVE);
    if (!crudo) return [];
    try {
      const datos = JSON.parse(crudo);
      return Array.isArray(datos) ? datos.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  };
  guardar_fn = function() {
    __privateGet(this, _almacen).escribir(_RegistroLecturas.CLAVE, JSON.stringify([...__privateGet(this, _leidos)]));
  };
  _RegistroLecturas.CLAVE = "rtb-read-notices";
  var RegistroLecturas = _RegistroLecturas;

  // src/vista/Vista.ts
  function escaparHtml(texto) {
    return texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  var Vista = class _Vista {
    constructor(nombre) {
      this.nombre = nombre;
      this.raiz = _Vista.requerir(`#view-${nombre}`);
    }
    /** Busca un elemento obligatorio; falla con un mensaje claro si no existe. */
    static requerir(selector, base = document) {
      const el = base.querySelector(selector);
      if (!el) throw new Error(`No se encontr\xF3 el elemento ${selector} en index.html`);
      return el;
    }
    static todos(selector, base = document) {
      return [...base.querySelectorAll(selector)];
    }
    activar(activa) {
      this.raiz.classList.toggle("active", activa);
    }
  };

  // src/vista/Notificador.ts
  var _elemento, _temporizador;
  var Notificador = class {
    constructor() {
      __privateAdd(this, _elemento, Vista.requerir("#toast"));
      __privateAdd(this, _temporizador);
    }
    mostrar(mensaje, duracionMs = 2200) {
      __privateGet(this, _elemento).textContent = mensaje;
      __privateGet(this, _elemento).classList.add("show");
      window.clearTimeout(__privateGet(this, _temporizador));
      __privateSet(this, _temporizador, window.setTimeout(() => __privateGet(this, _elemento).classList.remove("show"), duracionMs));
    }
  };
  _elemento = new WeakMap();
  _temporizador = new WeakMap();

  // src/vista/Vistas.ts
  function chipEstado(estado) {
    const info = ETIQUETAS_ESTADO[estado];
    return `<span class="estado-dato ${estado}" title="${escaparHtml(info.descripcion)}">${escaparHtml(info.etiqueta)}</span>`;
  }
  var _ctx;
  var VistaInicio = class extends Vista {
    constructor(ctx) {
      super("inicio");
      __privateAdd(this, _ctx);
      __privateSet(this, _ctx, ctx);
    }
    renderizar() {
      const zona = __privateGet(this, _ctx).zonaActual();
      const proximo = zona.proximoHorario();
      Vista.requerir("#activeZoneLabel").textContent = `${zona.nombre} \xB7 Zona de demostraci\xF3n`;
      Vista.requerir("#nextService").textContent = proximo.resumen();
      Vista.requerir("#nextWaste").textContent = proximo.tipoResiduo;
      const reciente = __privateGet(this, _ctx).catalogo.avisoReciente(zona.id);
      Vista.requerir("#latestNoticeTitle").textContent = reciente?.titulo ?? "Sin avisos para esta zona";
      Vista.requerir("#latestNoticeMeta").textContent = reciente ? `${reciente.etiqueta} \xB7 ${reciente.fecha}` : "";
      const ruta = __privateGet(this, _ctx).ruta;
      Vista.requerir("#trackerStatus").textContent = ruta.finalizada ? "Recorrido de prueba finalizado" : "Veh\xEDculo en recorrido";
      Vista.requerir("#trackerMeta").textContent = `\xDAltima actualizaci\xF3n simulada \xB7 ${ruta.puntoActual.hora}`;
    }
  };
  _ctx = new WeakMap();
  var _ctx2, _VistaHorarios_instances, tarjeta_fn;
  var VistaHorarios = class extends Vista {
    constructor(ctx) {
      super("horarios");
      __privateAdd(this, _VistaHorarios_instances);
      __privateAdd(this, _ctx2);
      __privateSet(this, _ctx2, ctx);
    }
    renderizar() {
      const zona = __privateGet(this, _ctx2).zonaActual();
      Vista.requerir("#scheduleZone").textContent = zona.nombre;
      Vista.requerir("#scheduleList").innerHTML = zona.horarios.map((h) => __privateMethod(this, _VistaHorarios_instances, tarjeta_fn).call(this, zona, h)).join("");
      Vista.requerir("#estadoLegend").innerHTML = Object.values(EstadoDato).map((s) => `<span>${chipEstado(s)} ${escaparHtml(ETIQUETAS_ESTADO[s].descripcion)}</span>`).join("");
    }
  };
  _ctx2 = new WeakMap();
  _VistaHorarios_instances = new WeakSet();
  tarjeta_fn = function(zona, h) {
    const afectan = __privateGet(this, _ctx2).catalogo.avisosQueAfectan(zona.id, h);
    const alerta = afectan.map((a) => `<button class="schedule-alert ${a.tipo}" data-notice="${a.id}"><span aria-hidden="true">${a.icono}</span> ${escaparHtml(a.etiqueta)}: ${escaparHtml(a.titulo)}</button>`).join("");
    return `
      <article class="schedule-item">
        <div class="day-block"><strong>${escaparHtml(h.fecha)}</strong><small>${escaparHtml(h.dia)}</small></div>
        <div class="schedule-detail"><h3>${escaparHtml(h.tipoResiduo)} ${chipEstado(h.estado)}</h3><p>${escaparHtml(h.nota)}</p>${alerta}</div>
        <span class="schedule-time">\u25F7 &nbsp;${escaparHtml(h.hora)}</span>
      </article>`;
  };
  var _ctx3;
  var _VistaAvisos = class _VistaAvisos extends Vista {
    constructor(ctx) {
      super("avisos");
      __privateAdd(this, _ctx3);
      this.filtro = "todos";
      __privateSet(this, _ctx3, ctx);
    }
    static tarjeta(a) {
      return `<article class="notice-card" tabindex="0" role="button" data-notice="${a.id}" aria-label="Abrir aviso: ${escaparHtml(a.titulo)}">
      <span class="notice-symbol ${a.tipo}">${a.icono}</span><div><h3 class="notice-title">${escaparHtml(a.titulo)}</h3><p class="notice-desc">${escaparHtml(a.cuerpo)}</p></div>
      <div class="notice-meta"><span class="notice-type">${escaparHtml(a.etiqueta)}</span><time class="notice-date">${escaparHtml(a.fecha)}</time>
      <span class="notice-zone">${a.esGeneral() ? "Todas las zonas" : "Esta zona"}</span></div></article>`;
    }
    renderizar() {
      const zona = __privateGet(this, _ctx3).zonaActual();
      const visibles = __privateGet(this, _ctx3).catalogo.avisosDe(zona.id, this.filtro);
      Vista.requerir("#noticeList").innerHTML = visibles.map((a) => _VistaAvisos.tarjeta(a)).join("") || "<p>No hay avisos de este tipo para esta zona en la demostraci\xF3n.</p>";
      const total = __privateGet(this, _ctx3).catalogo.avisosDe(zona.id).length;
      Vista.requerir("#noticeCount").textContent = String(total);
      Vista.requerir('.filter-chip[data-filter="todos"] span').textContent = String(total);
      Vista.todos(".filter-chip").forEach((b) => b.classList.toggle("selected", b.dataset.filter === this.filtro));
    }
  };
  _ctx3 = new WeakMap();
  var VistaAvisos = _VistaAvisos;
  var _ctx4;
  var VistaRuta = class extends Vista {
    constructor(ctx) {
      super("rastreo");
      __privateAdd(this, _ctx4);
      __privateSet(this, _ctx4, ctx);
    }
    renderizar() {
      const ruta = __privateGet(this, _ctx4).ruta;
      const p = ruta.puntoActual;
      const marcador = Vista.requerir("#vehicleMarker");
      marcador.style.left = `${p.x}%`;
      marcador.style.bottom = `${100 - p.y}%`;
      Vista.requerir("#mapZone").textContent = __privateGet(this, _ctx4).zonaActual().nombre;
      Vista.requerir("#routePlace").textContent = p.lugar;
      Vista.requerir("#routeNext").textContent = p.siguiente;
      Vista.requerir("#routeTime").textContent = p.hora;
      Vista.requerir("#progressLabel").textContent = `${ruta.posicion} de ${ruta.totalPuntos}`;
      Vista.requerir("#progressBar").style.width = `${ruta.porcentaje}%`;
      Vista.requerir("#routeState").textContent = ruta.finalizada ? "Recorrido de muestra finalizado" : "En recorrido";
      Vista.requerir("#advanceRoute").innerHTML = ruta.finalizada ? "Reiniciar simulaci\xF3n <span>\u21BA</span>" : "Avanzar simulaci\xF3n <span>\u2192</span>";
    }
  };
  _ctx4 = new WeakMap();
  var _ctx5;
  var VistaNotificaciones = class extends Vista {
    constructor(ctx) {
      super("notificaciones");
      __privateAdd(this, _ctx5);
      __privateSet(this, _ctx5, ctx);
    }
    renderizar() {
      const { catalogo, lecturas } = __privateGet(this, _ctx5);
      Vista.requerir("#notificationPanel").innerHTML = catalogo.avisos.map((a) => {
        const leido = lecturas.estaLeido(a.id);
        return `<article class="notification-item ${leido ? "" : "unread"}"><span class="notice-symbol ${a.tipo}">${a.icono}</span>
        <div><strong>${escaparHtml(a.titulo)}</strong><small>${escaparHtml(a.etiqueta)} \xB7 ${escaparHtml(a.fecha)} \xB7 Demostraci\xF3n</small></div>
        <span class="read-state">${leido ? "Revisado" : "Nuevo"}</span></article>`;
      }).join("");
    }
  };
  _ctx5 = new WeakMap();

  // src/app/AplicacionRastreaTuBasura.ts
  var _zonaActual, _notificador, _inicio, _horarios2, _avisos2, _rutaVista, _notificaciones, _vistas, _AplicacionRastreaTuBasura_instances, renderizarTodo_fn, actualizarIndicador_fn, conectarTarjetasAviso_fn, conectarEventos_fn;
  var AplicacionRastreaTuBasura = class {
    constructor(catalogo, lecturas, ruta) {
      __privateAdd(this, _AplicacionRastreaTuBasura_instances);
      __privateAdd(this, _zonaActual);
      __privateAdd(this, _notificador, new Notificador());
      __privateAdd(this, _inicio);
      __privateAdd(this, _horarios2);
      __privateAdd(this, _avisos2);
      __privateAdd(this, _rutaVista);
      __privateAdd(this, _notificaciones);
      __privateAdd(this, _vistas);
      this.catalogo = catalogo;
      this.lecturas = lecturas;
      this.ruta = ruta;
      __privateSet(this, _zonaActual, catalogo.zonas[0].id);
      __privateSet(this, _inicio, new VistaInicio(this));
      __privateSet(this, _horarios2, new VistaHorarios(this));
      __privateSet(this, _avisos2, new VistaAvisos(this));
      __privateSet(this, _rutaVista, new VistaRuta(this));
      __privateSet(this, _notificaciones, new VistaNotificaciones(this));
      __privateSet(this, _vistas, [__privateGet(this, _inicio), __privateGet(this, _horarios2), __privateGet(this, _avisos2), __privateGet(this, _rutaVista), __privateGet(this, _notificaciones)]);
    }
    zonaActual() {
      return this.catalogo.zona(__privateGet(this, _zonaActual));
    }
    /** Conecta eventos y dibuja el estado inicial. */
    iniciar() {
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarEventos_fn).call(this);
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, renderizarTodo_fn).call(this);
      const pedida = new URLSearchParams(location.search).get("view");
      if (pedida && __privateGet(this, _vistas).some((v) => v.nombre === pedida)) this.irA(pedida);
    }
    irA(nombre) {
      for (const v of __privateGet(this, _vistas)) v.activar(v.nombre === nombre);
      Vista.todos(".nav-link").forEach((b) => b.classList.toggle("active", b.dataset.view === nombre));
      if (nombre === "notificaciones") __privateGet(this, _notificaciones).renderizar();
      Vista.requerir("#mainContent").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    cambiarZona(id) {
      __privateSet(this, _zonaActual, this.catalogo.existeZona(id) ? id : this.catalogo.zonas[0].id);
      for (const sel of Vista.todos("#zoneSelect, #scheduleZoneSelect")) sel.value = __privateGet(this, _zonaActual);
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, renderizarTodo_fn).call(this);
      __privateGet(this, _notificador).mostrar(`Zona de demostraci\xF3n: ${this.zonaActual().nombre}`);
    }
    filtrarAvisos(filtro) {
      __privateGet(this, _avisos2).filtro = filtro;
      __privateGet(this, _avisos2).renderizar();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarTarjetasAviso_fn).call(this);
    }
    abrirAviso(id) {
      const aviso = this.catalogo.aviso(id);
      if (!aviso) return;
      this.lecturas.marcarLeido(id);
      const zonas = aviso.esGeneral() ? "Todas las zonas de demostraci\xF3n" : aviso.zonas.map((z) => this.catalogo.zona(z).nombre).join(", ");
      const horario = aviso.diaAfectado ? ` \xB7 <strong>Horario afectado:</strong> ${escaparHtml(aviso.diaAfectado)}` : "";
      Vista.requerir("#dialogContent").innerHTML = `<span class="dialog-meta">${escaparHtml(aviso.etiqueta)} \xB7 ${escaparHtml(aviso.fecha)} \xB7 Aviso de demostraci\xF3n</span>
       <h2 class="dialog-title">${escaparHtml(aviso.titulo)}</h2><p class="dialog-body">${escaparHtml(aviso.cuerpo)}</p>
       <p class="dialog-body"><strong>Zona:</strong> ${escaparHtml(zonas)}${horario}. Este contenido es ficticio; consulta los canales oficiales para conocer informaci\xF3n vigente.</p>`;
      Vista.requerir("#noticeDialog").showModal();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, actualizarIndicador_fn).call(this);
    }
    avanzarRuta() {
      const reinicio = this.ruta.avanzar();
      __privateGet(this, _rutaVista).renderizar();
      __privateGet(this, _inicio).renderizar();
      __privateGet(this, _notificador).mostrar(reinicio ? "Simulaci\xF3n reiniciada" : "Ubicaci\xF3n de muestra actualizada");
    }
    marcarTodosLeidos() {
      this.lecturas.marcarTodos(this.catalogo.avisos.map((a) => a.id));
      __privateGet(this, _notificaciones).renderizar();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, actualizarIndicador_fn).call(this);
      __privateGet(this, _notificador).mostrar("Avisos marcados como revisados en este navegador");
    }
  };
  _zonaActual = new WeakMap();
  _notificador = new WeakMap();
  _inicio = new WeakMap();
  _horarios2 = new WeakMap();
  _avisos2 = new WeakMap();
  _rutaVista = new WeakMap();
  _notificaciones = new WeakMap();
  _vistas = new WeakMap();
  _AplicacionRastreaTuBasura_instances = new WeakSet();
  renderizarTodo_fn = function() {
    for (const v of __privateGet(this, _vistas)) v.renderizar();
    __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarTarjetasAviso_fn).call(this);
    __privateMethod(this, _AplicacionRastreaTuBasura_instances, actualizarIndicador_fn).call(this);
  };
  actualizarIndicador_fn = function() {
    const pendientes = this.lecturas.hayPendientes(this.catalogo.avisos.map((a) => a.id));
    Vista.requerir("#unreadDot").style.display = pendientes ? "block" : "none";
  };
  /** Las tarjetas se regeneran al filtrar o cambiar de zona; se reconectan aquí. */
  conectarTarjetasAviso_fn = function() {
    for (const el of Vista.todos("[data-notice]")) {
      el.onclick = () => this.abrirAviso(el.dataset.notice);
      el.onkeydown = (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this.abrirAviso(el.dataset.notice);
        }
      };
    }
  };
  conectarEventos_fn = function() {
    Vista.todos(".nav-link").forEach((b) => b.addEventListener("click", () => this.irA(b.dataset.view)));
    Vista.todos("[data-go]").forEach((b) => b.addEventListener("click", () => this.irA(b.dataset.go)));
    for (const sel of Vista.todos("#zoneSelect, #scheduleZoneSelect")) {
      sel.addEventListener("change", () => this.cambiarZona(sel.value));
    }
    Vista.todos(".filter-chip").forEach((b) => b.addEventListener("click", () => this.filtrarAvisos(b.dataset.filter)));
    Vista.requerir("#openLatestNotice").addEventListener("click", () => {
      const reciente = this.catalogo.avisoReciente(__privateGet(this, _zonaActual));
      if (reciente) this.abrirAviso(reciente.id);
    });
    Vista.requerir("#notificationsButton").addEventListener("click", () => this.irA("notificaciones"));
    Vista.requerir("#advanceRoute").addEventListener("click", () => this.avanzarRuta());
    Vista.requerir("#markAllRead").addEventListener("click", () => this.marcarTodosLeidos());
    const dialogo = Vista.requerir("#noticeDialog");
    dialogo.addEventListener("click", (ev) => {
      if (ev.target === dialogo) dialogo.close();
    });
  };

  // src/app/main.ts
  document.addEventListener("DOMContentLoaded", () => {
    const app = new AplicacionRastreaTuBasura(
      crearCatalogoDemostracion(),
      new RegistroLecturas(new AlmacenamientoNavegador()),
      crearRutaDemostracion()
    );
    app.iniciar();
  });
})();
