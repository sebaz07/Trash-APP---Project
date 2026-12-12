import { crearCatalogoDemostracion, crearRutaDemostracion } from '../datos/DatosDemostracion';
import { AlmacenamientoNavegador, NotasPrueba, RegistroLecturas } from '../servicios/RegistroLecturas';
import { AplicacionRastreaTuBasura } from './AplicacionRastreaTuBasura';

/** Punto de entrada: arma las dependencias y arranca la aplicación. */
document.addEventListener('DOMContentLoaded', () => {
  const almacen = new AlmacenamientoNavegador();
  const app = new AplicacionRastreaTuBasura(
    crearCatalogoDemostracion(),
    new RegistroLecturas(almacen),
    crearRutaDemostracion(),
    new NotasPrueba(almacen),
  );
  app.iniciar();
});
