import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AvisoCambioHorario, AvisoInformativo, TODAS_LAS_ZONAS } from '../src/modelo/Aviso';
import { EstadoDato } from '../src/modelo/EstadoDato';
import { Horario } from '../src/modelo/Horario';
import { RutaSimulada } from '../src/modelo/RutaSimulada';
import { Zona } from '../src/modelo/Zona';
import { CatalogoRecoleccion } from '../src/servicios/CatalogoRecoleccion';
import { AlmacenamientoMemoria, NotasPrueba, RegistroLecturas } from '../src/servicios/RegistroLecturas';
import { crearCatalogoDemostracion, crearRutaDemostracion } from '../src/datos/DatosDemostracion';

test('CA-01 · cada zona muestra su próximo horario de demostración', () => {
  const catalogo = crearCatalogoDemostracion();
  assert.equal(catalogo.zonas.length, 3);
  assert.equal(catalogo.zona('norte').proximoHorario().resumen(), 'Lunes · 7:00 a. m.');
  assert.equal(catalogo.zona('centro').proximoHorario().tipoResiduo, 'Ordinarios y orgánicos');
});

test('zona inexistente: el catálogo vuelve a la primera zona', () => {
  assert.equal(crearCatalogoDemostracion().zona('oeste').id, 'norte');
});

test('los horarios se crean como programados y exigen día y hora', () => {
  const h = new Horario({ dia: 'Lunes', fecha: '04', tipoResiduo: 'Ordinarios', hora: '7:00', nota: '' });
  assert.equal(h.estado, EstadoDato.Programado);
  assert.throws(() => new Horario({ dia: '', fecha: '04', tipoResiduo: 'x', hora: '7:00', nota: '' }));
});

test('la lista de horarios de una zona no se puede modificar desde fuera', () => {
  const zona = crearCatalogoDemostracion().zona('sur');
  const copia = zona.horarios as Horario[];
  copia.pop();
  assert.equal(zona.horarios.length, 3);
});

test('regla aviso–zona: un aviso general aplica a todas las zonas; uno específico solo a la suya', () => {
  const catalogo = crearCatalogoDemostracion();
  assert.deepEqual(catalogo.avisosDe('norte').map((a) => a.id), ['n1', 'n3']);
  assert.deepEqual(catalogo.avisosDe('centro').map((a) => a.id), ['n1', 'n2']);
  assert.deepEqual(catalogo.avisosDe('sur').map((a) => a.id), ['n1']);
});

test('CA-02 · filtro por tipo dentro de la zona', () => {
  const catalogo = crearCatalogoDemostracion();
  assert.deepEqual(catalogo.avisosDe('centro', 'cambio').map((a) => a.id), ['n2']);
  assert.deepEqual(catalogo.avisosDe('sur', 'retraso'), []);
});

test('regla aviso–horario: el cambio del Centro afecta solo el jueves del Centro', () => {
  const catalogo = crearCatalogoDemostracion();
  const centro = catalogo.zona('centro');
  const jueves = centro.horarioDelDia('Jueves')!;
  const martes = centro.horarioDelDia('Martes')!;
  assert.deepEqual(catalogo.avisosQueAfectan('centro', jueves).map((a) => a.id), ['n2']);
  assert.deepEqual(catalogo.avisosQueAfectan('centro', martes), []);
  const juevesSur = catalogo.zona('sur').horarioDelDia('Jueves')!;
  assert.deepEqual(catalogo.avisosQueAfectan('sur', juevesSur), []);
});

test('un cambio de horario sin día afectado es inválido', () => {
  assert.throws(() => new AvisoCambioHorario({ id: 'x', titulo: 't', fecha: 'f', cuerpo: 'c', zonas: ['norte'] }));
});

test('el catálogo rechaza avisos que referencian zonas inexistentes', () => {
  const zona = new Zona('a', 'A', [new Horario({ dia: 'Lunes', fecha: '1', tipoResiduo: 'x', hora: '7', nota: '' })]);
  const aviso = new AvisoInformativo({ id: 'z', titulo: 't', fecha: 'f', cuerpo: 'c', zonas: ['b'] });
  assert.throws(() => new CatalogoRecoleccion([zona], [aviso]));
  const general = new AvisoInformativo({ id: 'g', titulo: 't', fecha: 'f', cuerpo: 'c', zonas: [TODAS_LAS_ZONAS] });
  assert.doesNotThrow(() => new CatalogoRecoleccion([zona], [general]));
});

test('polimorfismo: cada subclase de Aviso define su etiqueta e ícono', () => {
  const tipos = crearCatalogoDemostracion().avisos.map((a) => [a.tipo, a.etiqueta, a.icono]);
  assert.deepEqual(tipos, [['informativo', 'Informativo', 'info'], ['cambio', 'Cambio de horario', 'refresh-cw'], ['retraso', 'Retraso', 'clock']]);
});

test('CA-03 · la ruta es simulada, avanza punto a punto y reinicia al final', () => {
  const ruta = crearRutaDemostracion();
  assert.equal(ruta.estado, EstadoDato.Simulado);
  assert.equal(ruta.posicion, 1);
  assert.equal(ruta.avanzar(), false);
  assert.equal(ruta.avanzar(), false);
  assert.equal(ruta.finalizada, true);
  assert.equal(ruta.porcentaje, 100);
  assert.equal(ruta.avanzar(), true);
  assert.equal(ruta.posicion, 1);
  assert.throws(() => new RutaSimulada([{ x: 0, y: 0, lugar: '', siguiente: '', hora: '' }]));
});

test('registro de lecturas: marca, persiste y tolera datos corruptos', () => {
  const almacen = new AlmacenamientoMemoria();
  const registro = new RegistroLecturas(almacen);
  assert.equal(registro.hayPendientes(['n1', 'n2']), true);
  registro.marcarLeido('n1');
  assert.equal(new RegistroLecturas(almacen).estaLeido('n1'), true);
  registro.marcarTodos(['n1', 'n2']);
  assert.equal(registro.hayPendientes(['n1', 'n2']), false);
  almacen.escribir(RegistroLecturas.CLAVE, '{no es json');
  assert.equal(new RegistroLecturas(almacen).estaLeido('n1'), false);
});

test('registro de lecturas: cuenta pendientes y se reinicia', () => {
  const ids = ['n1', 'n2', 'n3'];
  const registro = new RegistroLecturas(new AlmacenamientoMemoria());
  registro.marcarLeido('n2');
  assert.equal(registro.contarPendientes(ids), 2);
  registro.reiniciar();
  assert.equal(registro.contarPendientes(ids), 3);
});

test('CA-06 · las notas de la prueba se guardan sin espacios sobrantes', () => {
  const almacen = new AlmacenamientoMemoria();
  new NotasPrueba(almacen).guardar('  Participante 1: encontró su horario sin ayuda.  ');
  assert.equal(new NotasPrueba(almacen).leer(), 'Participante 1: encontró su horario sin ayuda.');
});
