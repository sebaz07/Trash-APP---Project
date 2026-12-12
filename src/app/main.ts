import { crearCatalogoDemostracion, crearRutaDemostracion } from '../datos/DatosDemostracion';
import { AlmacenamientoNavegador, RegistroLecturas } from '../servicios/RegistroLecturas';
import { AplicacionRastreaTuBasura } from './AplicacionRastreaTuBasura';

/** Punto de entrada: arma las dependencias y arranca la aplicación. */
document.addEventListener('DOMContentLoaded', () => {
  const app = new AplicacionRastreaTuBasura(
    crearCatalogoDemostracion(),
    new RegistroLecturas(new AlmacenamientoNavegador()),
    crearRutaDemostracion(),
  );
  app.iniciar();
});
