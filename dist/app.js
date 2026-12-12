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
      return "info";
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
      return "refresh-cw";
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
      return "clock";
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
    /** Copia de los puntos del recorrido (solo lectura para la vista). */
    get puntos() {
      return [...__privateGet(this, _puntos)];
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
    /** Cuántos de los avisos indicados siguen sin revisar. */
    contarPendientes(ids) {
      let n = 0;
      for (const id of ids) if (!__privateGet(this, _leidos).has(id)) n++;
      return n;
    }
    /** Restablece la demostración: todos los avisos vuelven a "Nuevo". */
    reiniciar() {
      __privateGet(this, _leidos).clear();
      __privateMethod(this, _RegistroLecturas_instances, guardar_fn).call(this);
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
  var _almacen2;
  var _NotasPrueba = class _NotasPrueba {
    constructor(almacen) {
      __privateAdd(this, _almacen2);
      __privateSet(this, _almacen2, almacen);
    }
    leer() {
      return __privateGet(this, _almacen2).leer(_NotasPrueba.CLAVE) ?? "";
    }
    guardar(texto) {
      __privateGet(this, _almacen2).escribir(_NotasPrueba.CLAVE, texto.trim());
    }
  };
  _almacen2 = new WeakMap();
  _NotasPrueba.CLAVE = "rtb-notes";
  var NotasPrueba = _NotasPrueba;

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

  // src/vista/Iconos.ts
  var TRAZOS = {
    "house": '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/> <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "calendar-days": '<path d="M8 2v3"/> <path d="M16 2v3"/> <rect x="3" y="3" width="18" height="18" rx="2"/> <path d="M3 9h18"/> <path d="M8 13h.01"/> <path d="M12 13h.01"/> <path d="M16 13h.01"/> <path d="M8 17h.01"/> <path d="M12 17h.01"/> <path d="M16 17h.01"/>',
    "megaphone": '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/> <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/> <path d="M8 6v8"/>',
    "route": '<path d="M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15"/> <circle cx="18" cy="19" r="3"/> <circle cx="6" cy="5" r="3"/>',
    "clipboard-list": '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/> <path d="M12 11h4"/> <path d="M12 16h4"/> <path d="M8 11h.01"/> <path d="M8 16h.01"/>',
    "recycle": '<path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.79 1.79 0 0 1-.004-1.784L7.196 9.5"/> <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.78 1.78 0 0 0 0-1.775l-1.226-2.12"/> <path d="m14 16-3 3 3 3"/> <path d="M8.293 13.596 7.196 9.5 3.1 10.598"/> <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.78 1.78 0 0 1 1.546.888l3.943 6.843"/> <path d="m13.378 9.633 4.096 1.098 1.097-4.096"/>',
    "bell": '<path d="M10.268 21a2 2 0 0 0 3.464 0"/> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    "shield-alert": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/> <path d="M12 8v4"/> <path d="M12 16h.01"/>',
    "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/> <path d="M21 3v5h-5"/> <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/> <path d="M8 16H3v5"/>',
    "clock": '<circle cx="12" cy="12" r="10"/> <path d="M12 6v6l4 2"/>',
    "info": '<circle cx="12" cy="12" r="10"/> <path d="M12 16v-4"/> <path d="M12 8h.01"/>',
    "leaf": '<path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/> <path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/>',
    "package": '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/> <path d="M12 22V12"/> <polyline points="3.29 7 12 12 20.71 7"/> <path d="m7.5 4.27 9 5.15"/>',
    "sparkles": '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/> <path d="M20 2v4"/> <path d="M22 4h-4"/> <circle cx="4" cy="20" r="2"/>',
    "triangle-alert": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/> <path d="M12 9v4"/> <path d="M12 17h.01"/>',
    "arrow-right": '<path d="M5 12h14"/> <path d="m12 5 7 7-7 7"/>',
    "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/> <circle cx="12" cy="10" r="3"/>',
    "lightbulb": '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/> <path d="M9 18h6"/> <path d="M10 22h4"/>',
    "truck": '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/> <path d="M15 18H9"/> <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/> <circle cx="17" cy="18" r="2"/> <circle cx="7" cy="18" r="2"/>',
    "step-forward": '<path d="M10.029 4.285A2 2 0 0 0 7 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/> <path d="M3 4v16"/>',
    "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/> <path d="M3 3v5h5"/>',
    "check-check": '<path d="M18 6 7 17l-5-5"/> <path d="m22 10-7.5 7.5L13 16"/>',
    "bell-off": '<path d="M10.268 21a2 2 0 0 0 3.464 0"/> <path d="M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"/> <path d="m2 2 20 20"/> <path d="M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"/>',
    "inbox": '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/> <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11"/>',
    "x": '<path d="M18 6 6 18"/> <path d="m6 6 12 12"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/> <path d="m16 9-5.5 5.5L8 12"/>',
    "list-checks": '<path d="M13 5h8"/> <path d="M13 12h8"/> <path d="M13 19h8"/> <path d="m3 17 2 2 4-4"/> <path d="m3 7 2 2 4-4"/>',
    "map": '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/> <path d="M15 5.764v15"/> <path d="M9 3.236v15"/>',
    "sun": '<circle cx="12" cy="12" r="4"/> <path d="M12 2v2"/> <path d="M12 20v2"/> <path d="m4.93 4.93 1.41 1.41"/> <path d="m17.66 17.66 1.41 1.41"/> <path d="M2 12h2"/> <path d="M20 12h2"/> <path d="m6.34 17.66-1.41 1.41"/> <path d="m19.07 4.93-1.41 1.41"/>',
    "cloud": '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"/>',
    "trash-2": '<path d="M10 11v6"/> <path d="M14 11v6"/> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/> <path d="M3 6h18"/> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    "calendar-clock": '<path d="M16 2v3"/> <path d="M17 15.5v1.7l1 .625"/> <path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935"/> <path d="M3 9h9.873"/> <path d="M8 2v3"/> <circle cx="17" cy="17" r="5"/>',
    "navigation": '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/> <path d="M16 3.128a4 4 0 0 1 0 7.744"/> <path d="M22 21v-2a4 4 0 0 0-3-3.87"/> <circle cx="9" cy="7" r="4"/>',
    "target": '<circle cx="12" cy="12" r="10"/> <circle cx="12" cy="12" r="6"/> <circle cx="12" cy="12" r="2"/>',
    "flask-conical": '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/> <path d="M6.453 15h11.094"/> <path d="M8.5 2h7"/>',
    "eye": '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/> <circle cx="12" cy="12" r="3"/>'
  };
  var Iconos = class _Iconos {
    /** Devuelve el SVG de un ícono listo para insertar en el HTML. */
    static svg(nombre, clase = "icon") {
      const trazo = TRAZOS[nombre] ?? TRAZOS["info"];
      return `<svg class="${clase}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${trazo}</svg>`;
    }
    /** Reemplaza cada <i data-icon="nombre"> del documento por su SVG. */
    static hidratar(base = document) {
      for (const el of base.querySelectorAll("i[data-icon]")) {
        el.outerHTML = _Iconos.svg(el.dataset.icon, `icon ${el.className}`.trim());
      }
    }
  };

  // src/vista/Vistas.ts
  var Componentes = class {
    static chipEstado(estado) {
      const info = ETIQUETAS_ESTADO[estado];
      return `<span class="estado-dato ${estado}" title="${escaparHtml(info.descripcion)}">${escaparHtml(info.etiqueta)}</span>`;
    }
    static etiquetaAviso(a) {
      return `<span class="tag ${a.tipo}">${Iconos.svg(a.icono)}${escaparHtml(a.etiqueta)}</span>`;
    }
    /** Ícono según el tipo de residuo del horario. */
    static iconoResiduo(h) {
      const t = h.tipoResiduo.toLowerCase();
      const nombre = t.includes("aprovechable") ? "recycle" : t.includes("especial") ? "sparkles" : "leaf";
      return Iconos.svg(nombre);
    }
    static alcanceAviso(a, catalogo) {
      return a.esGeneral() ? "Todas las zonas" : a.zonas.map((z) => catalogo.zona(z).nombre).join(", ");
    }
  };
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
      Vista.requerir("#nextZoneName").textContent = zona.nombre;
      Vista.requerir("#nextDay").textContent = proximo.resumen();
      Vista.requerir("#nextWaste").textContent = proximo.tipoResiduo;
      Vista.requerir("#nextWasteIcon").innerHTML = Componentes.iconoResiduo(proximo);
      Vista.requerir("#nextMeta").innerHTML = `D\xEDa ${escaparHtml(proximo.fecha)} del mes de ejemplo ${Componentes.chipEstado(proximo.estado)}`;
      const reciente = __privateGet(this, _ctx).catalogo.avisoReciente(zona.id);
      Vista.requerir("#latestNotice").innerHTML = reciente ? `<button class="notice-mini" data-notice="${reciente.id}">
           <span class="row">${Componentes.etiquetaAviso(reciente)}<span>${escaparHtml(reciente.fecha)}</span></span>
           <strong>${escaparHtml(reciente.titulo)}</strong><p>${escaparHtml(reciente.cuerpo)}</p><span class="more">Abrir detalle \u2192</span></button>` : '<p class="muted small">No hay avisos para esta zona en la demostraci\xF3n.</p>';
      const ruta = __privateGet(this, _ctx).ruta;
      const p = ruta.puntoActual;
      Vista.requerir("#routeMiniName").textContent = p.lugar;
      Vista.requerir("#routeMiniMeta").innerHTML = `Hora simulada: <strong>${escaparHtml(p.hora)}</strong> \xB7 Progreso ${ruta.posicion}/${ruta.totalPuntos}`;
      Vista.requerir("#routeMiniBar").style.width = `${ruta.porcentaje}%`;
    }
  };
  _ctx = new WeakMap();
  var _ctx2, _VistaHorarios_instances, fila_fn;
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
      Vista.requerir("#scheduleList").innerHTML = zona.horarios.map((h) => __privateMethod(this, _VistaHorarios_instances, fila_fn).call(this, zona, h)).join("");
      Vista.requerir("#estadoLegend").innerHTML = Object.values(EstadoDato).map((s) => `<div>${Componentes.chipEstado(s)}<span>${escaparHtml(ETIQUETAS_ESTADO[s].descripcion)}</span></div>`).join("");
    }
  };
  _ctx2 = new WeakMap();
  _VistaHorarios_instances = new WeakSet();
  fila_fn = function(zona, h) {
    const alertas = __privateGet(this, _ctx2).catalogo.avisosQueAfectan(zona.id, h).map((a) => `<button class="slot-alert ${a.tipo}" data-notice="${a.id}">${Iconos.svg(a.icono)}${escaparHtml(a.etiqueta)}: ${escaparHtml(a.titulo)}</button>`).join("");
    return `
      <li>
        <div class="day-chip"><small>${escaparHtml(h.dia.slice(0, 3))}</small><strong>${escaparHtml(h.fecha)}</strong></div>
        <div class="slot-main">
          <span class="slot-icon">${Componentes.iconoResiduo(h)}</span>
          <div><p class="slot-title">${escaparHtml(h.dia)} \xB7 ${escaparHtml(h.tipoResiduo)} ${Componentes.chipEstado(h.estado)}</p>
          <p class="slot-note">${escaparHtml(h.nota)}</p>${alertas}</div>
        </div>
        <span class="slot-time">${escaparHtml(h.hora)}</span>
      </li>`;
  };
  var _ctx3, _VistaAvisos_instances, tarjeta_fn;
  var VistaAvisos = class extends Vista {
    constructor(ctx) {
      super("avisos");
      __privateAdd(this, _VistaAvisos_instances);
      __privateAdd(this, _ctx3);
      this.filtro = "todos";
      __privateSet(this, _ctx3, ctx);
    }
    renderizar() {
      const zona = __privateGet(this, _ctx3).zonaActual();
      const visibles = __privateGet(this, _ctx3).catalogo.avisosDe(zona.id, this.filtro);
      Vista.requerir("#noticeList").innerHTML = visibles.map((a) => __privateMethod(this, _VistaAvisos_instances, tarjeta_fn).call(this, a)).join("") || `<li class="empty">${Iconos.svg("inbox")}<strong>No hay avisos de este tipo para ${escaparHtml(zona.nombre)}.</strong><span>Prueba con otro filtro o cambia de zona.</span></li>`;
      Vista.requerir("#noticeCount").textContent = String(__privateGet(this, _ctx3).catalogo.avisosDe(zona.id).length);
      Vista.todos(".chip[data-filter]").forEach((b) => {
        const activo = b.dataset.filter === this.filtro;
        b.classList.toggle("selected", activo);
        b.setAttribute("aria-pressed", String(activo));
      });
    }
  };
  _ctx3 = new WeakMap();
  _VistaAvisos_instances = new WeakSet();
  tarjeta_fn = function(a) {
    const leido = __privateGet(this, _ctx3).lecturas.estaLeido(a.id);
    return `<li><button class="notice-card ${a.tipo}" data-notice="${a.id}" aria-label="Abrir aviso: ${escaparHtml(a.titulo)}">
      <span class="notice-band"></span>
      <span class="notice-body">
        <span class="row">${Componentes.etiquetaAviso(a)}<span class="read-flag ${leido ? "" : "nuevo"}">${leido ? "\u2713 Revisado" : "\u25CF Nuevo"}</span></span>
        <h3>${escaparHtml(a.titulo)}</h3><span class="notice-date">${escaparHtml(a.fecha)}</span>
        <p>${escaparHtml(a.cuerpo)}</p>
        <span class="notice-foot"><span class="zone-pill">${Iconos.svg("map-pin")}${escaparHtml(Componentes.alcanceAviso(a, __privateGet(this, _ctx3).catalogo))}</span><span class="more">Leer detalle \u2192</span></span>
      </span></button></li>`;
  };
  var _ctx4, _VistaRuta_instances, mapa_fn;
  var VistaRuta = class extends Vista {
    constructor(ctx) {
      super("rastreo");
      __privateAdd(this, _VistaRuta_instances);
      __privateAdd(this, _ctx4);
      __privateSet(this, _ctx4, ctx);
    }
    renderizar() {
      const ruta = __privateGet(this, _ctx4).ruta;
      const p = ruta.puntoActual;
      Vista.requerir("#routeMap").innerHTML = __privateMethod(this, _VistaRuta_instances, mapa_fn).call(this, ruta);
      Vista.requerir("#routePlace").textContent = p.lugar;
      Vista.requerir("#routeNext").textContent = p.siguiente;
      Vista.requerir("#routeTime").textContent = p.hora;
      Vista.requerir("#progressLabel").textContent = `${ruta.posicion}/${ruta.totalPuntos}`;
      Vista.requerir("#progressBar").style.width = `${ruta.porcentaje}%`;
      Vista.requerir("#routeState").textContent = ruta.finalizada ? "Recorrido de muestra finalizado" : "En recorrido (simulado)";
      Vista.requerir("#advanceRoute").innerHTML = ruta.finalizada ? `${Iconos.svg("rotate-ccw")}Reiniciar simulaci\xF3n` : `${Iconos.svg("step-forward")}Avanzar simulaci\xF3n`;
    }
  };
  _ctx4 = new WeakMap();
  _VistaRuta_instances = new WeakSet();
  /** Dibuja el mapa esquemático (coordenadas 0–100 × 0–75) con las paradas y el camión. */
  mapa_fn = function(ruta) {
    const pts = ruta.puntos.map((p) => ({ ...p, y: p.y * 0.75 }));
    const camino = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
    const actual = pts[ruta.posicion - 1];
    const paradas = pts.map((p, i) => {
      const hecha = i < ruta.posicion;
      return `<g><circle cx="${p.x}" cy="${p.y}" r="2.6" fill="${hecha ? "#1c3b31" : "#fff"}" stroke="#1c3b31" stroke-width=".7"/>
        <text x="${p.x}" y="${p.y + 6.2}" text-anchor="middle" font-size="2.4" font-weight="700" fill="#1c3b31" stroke="#ffffff" stroke-width=".9" paint-order="stroke" stroke-linejoin="round">${i + 1}. ${escaparHtml(p.lugar.replace("Cerca del ", ""))}</text></g>`;
    }).join("");
    return `<svg class="route-svg" viewBox="0 0 100 75" role="img" aria-label="Mapa esquem\xE1tico. Veh\xEDculo de muestra en ${escaparHtml(actual.lugar)}, parada ${ruta.posicion} de ${ruta.totalPuntos}.">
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
        <svg x="-3.2" y="-3.2" width="6.4" height="6.4" viewBox="0 0 24 24" fill="none" stroke="#1c3b31" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${Iconos.svg("truck").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
      </g>
    </svg>`;
  };
  var _ctx5;
  var VistaNotificaciones = class extends Vista {
    constructor(ctx) {
      super("notificaciones");
      __privateAdd(this, _ctx5);
      __privateSet(this, _ctx5, ctx);
    }
    renderizar() {
      const { catalogo, lecturas } = __privateGet(this, _ctx5);
      const ids = catalogo.avisos.map((a) => a.id);
      const pendientes = lecturas.contarPendientes(ids);
      Vista.requerir("#notifIntro").textContent = pendientes === 1 ? "1 aviso nuevo en esta bandeja local." : `${pendientes} avisos nuevos en esta bandeja local.`;
      Vista.requerir("#notificationPanel").innerHTML = catalogo.avisos.map((a) => {
        const leido = lecturas.estaLeido(a.id);
        return `<li><div><span class="row">${Componentes.etiquetaAviso(a)}<span>${escaparHtml(a.fecha)}</span></span><strong>${escaparHtml(a.titulo)}</strong></div>
        <span class="state-pill ${leido ? "revisado" : "nuevo"}">${leido ? "\u2713 Revisado" : "\u25CF Nuevo"}</span></li>`;
      }).join("");
      Vista.requerir("#markAllRead").disabled = pendientes === 0;
    }
  };
  _ctx5 = new WeakMap();
  var _ctx6;
  var VistaAcerca = class extends Vista {
    constructor(ctx) {
      super("acerca");
      __privateAdd(this, _ctx6);
      __privateSet(this, _ctx6, ctx);
    }
    renderizar() {
      const campo = Vista.requerir("#testNotes");
      if (document.activeElement !== campo) campo.value = __privateGet(this, _ctx6).notas.leer();
    }
  };
  _ctx6 = new WeakMap();

  // src/app/AplicacionRastreaTuBasura.ts
  var _zonaActual, _notificador, _inicio, _horarios2, _avisos2, _rutaVista, _notificaciones, _acerca, _vistas, _AplicacionRastreaTuBasura_instances, renderizarTodo_fn, actualizarIndicador_fn, conectarTarjetasAviso_fn, conectarEventos_fn;
  var AplicacionRastreaTuBasura = class {
    constructor(catalogo, lecturas, ruta, notas) {
      __privateAdd(this, _AplicacionRastreaTuBasura_instances);
      __privateAdd(this, _zonaActual);
      __privateAdd(this, _notificador, new Notificador());
      __privateAdd(this, _inicio);
      __privateAdd(this, _horarios2);
      __privateAdd(this, _avisos2);
      __privateAdd(this, _rutaVista);
      __privateAdd(this, _notificaciones);
      __privateAdd(this, _acerca);
      __privateAdd(this, _vistas);
      this.catalogo = catalogo;
      this.lecturas = lecturas;
      this.ruta = ruta;
      this.notas = notas;
      __privateSet(this, _zonaActual, catalogo.zonas[0].id);
      __privateSet(this, _inicio, new VistaInicio(this));
      __privateSet(this, _horarios2, new VistaHorarios(this));
      __privateSet(this, _avisos2, new VistaAvisos(this));
      __privateSet(this, _rutaVista, new VistaRuta(this));
      __privateSet(this, _notificaciones, new VistaNotificaciones(this));
      __privateSet(this, _acerca, new VistaAcerca(this));
      __privateSet(this, _vistas, [__privateGet(this, _inicio), __privateGet(this, _horarios2), __privateGet(this, _avisos2), __privateGet(this, _rutaVista), __privateGet(this, _notificaciones), __privateGet(this, _acerca)]);
    }
    zonaActual() {
      return this.catalogo.zona(__privateGet(this, _zonaActual));
    }
    /** Conecta eventos y dibuja el estado inicial. */
    iniciar() {
      Iconos.hidratar();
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
      Vista.requerir("#dialogContent").innerHTML = `<div class="dialog-tags">${Componentes.etiquetaAviso(aviso)}<span class="badge badge-gold">${Iconos.svg("shield-alert")}Aviso de demostraci\xF3n</span></div>
       <h2 class="dialog-title">${escaparHtml(aviso.titulo)}</h2><p class="dialog-date">Fecha: ${escaparHtml(aviso.fecha)}</p>
       <p class="dialog-body">${escaparHtml(aviso.cuerpo)}</p>
       <dl class="dialog-facts"><div><dt>Zona</dt><dd>${escaparHtml(Componentes.alcanceAviso(aviso, this.catalogo))}</dd></div>
         <div><dt>Horario afectado</dt><dd>${aviso.diaAfectado ? escaparHtml(aviso.diaAfectado) : "Ninguno"}</dd></div></dl>
       <p class="note">${Iconos.svg("triangle-alert")}Contenido ficticio. No proviene de ning\xFAn prestador oficial.</p>`;
      Vista.requerir("#noticeDialog").showModal();
      __privateGet(this, _avisos2).renderizar();
      __privateGet(this, _notificaciones).renderizar();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarTarjetasAviso_fn).call(this);
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, actualizarIndicador_fn).call(this);
    }
    avanzarRuta() {
      const reinicio = this.ruta.avanzar();
      __privateGet(this, _rutaVista).renderizar();
      __privateGet(this, _inicio).renderizar();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarTarjetasAviso_fn).call(this);
      __privateGet(this, _notificador).mostrar(reinicio ? "Simulaci\xF3n reiniciada" : "Ubicaci\xF3n de muestra actualizada");
    }
    marcarTodosLeidos() {
      this.lecturas.marcarTodos(this.catalogo.avisos.map((a) => a.id));
      __privateGet(this, _notificaciones).renderizar();
      __privateGet(this, _avisos2).renderizar();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarTarjetasAviso_fn).call(this);
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, actualizarIndicador_fn).call(this);
      __privateGet(this, _notificador).mostrar("Avisos marcados como revisados en este navegador");
    }
    reiniciarDemo() {
      this.lecturas.reiniciar();
      __privateMethod(this, _AplicacionRastreaTuBasura_instances, renderizarTodo_fn).call(this);
      __privateGet(this, _notificador).mostrar('Demo restablecida: los avisos vuelven a "Nuevo"');
    }
    guardarNotas() {
      this.notas.guardar(Vista.requerir("#testNotes").value);
      __privateGet(this, _notificador).mostrar("Observaciones guardadas en este navegador");
    }
  };
  _zonaActual = new WeakMap();
  _notificador = new WeakMap();
  _inicio = new WeakMap();
  _horarios2 = new WeakMap();
  _avisos2 = new WeakMap();
  _rutaVista = new WeakMap();
  _notificaciones = new WeakMap();
  _acerca = new WeakMap();
  _vistas = new WeakMap();
  _AplicacionRastreaTuBasura_instances = new WeakSet();
  renderizarTodo_fn = function() {
    for (const v of __privateGet(this, _vistas)) v.renderizar();
    __privateMethod(this, _AplicacionRastreaTuBasura_instances, conectarTarjetasAviso_fn).call(this);
    __privateMethod(this, _AplicacionRastreaTuBasura_instances, actualizarIndicador_fn).call(this);
  };
  actualizarIndicador_fn = function() {
    const pendientes = this.lecturas.contarPendientes(this.catalogo.avisos.map((a) => a.id));
    const insignia = Vista.requerir("#unreadBadge");
    insignia.textContent = String(pendientes);
    insignia.hidden = pendientes === 0;
    Vista.requerir("#notificationsButton").setAttribute("aria-label", `Notificaciones de demostraci\xF3n, ${pendientes} nuevas`);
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
    Vista.todos("[data-go]").forEach((b) => b.addEventListener("click", (ev) => {
      ev.preventDefault();
      this.irA(b.dataset.go);
    }));
    for (const sel of Vista.todos("#zoneSelect, #scheduleZoneSelect")) {
      sel.addEventListener("change", () => this.cambiarZona(sel.value));
    }
    Vista.todos(".chip[data-filter]").forEach((b) => b.addEventListener("click", () => this.filtrarAvisos(b.dataset.filter)));
    Vista.requerir("#notificationsButton").addEventListener("click", () => this.irA("notificaciones"));
    Vista.requerir("#advanceRoute").addEventListener("click", () => this.avanzarRuta());
    Vista.requerir("#markAllRead").addEventListener("click", () => this.marcarTodosLeidos());
    Vista.requerir("#resetDemo").addEventListener("click", () => this.reiniciarDemo());
    Vista.requerir("#saveNotes").addEventListener("click", () => this.guardarNotas());
    const dialogo = Vista.requerir("#noticeDialog");
    dialogo.addEventListener("click", (ev) => {
      if (ev.target === dialogo) dialogo.close();
    });
  };

  // src/app/main.ts
  document.addEventListener("DOMContentLoaded", () => {
    const almacen = new AlmacenamientoNavegador();
    const app = new AplicacionRastreaTuBasura(
      crearCatalogoDemostracion(),
      new RegistroLecturas(almacen),
      crearRutaDemostracion(),
      new NotasPrueba(almacen)
    );
    app.iniciar();
  });
})();
