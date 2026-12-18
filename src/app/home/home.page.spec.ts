
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './home.page';
import { EdadService } from './edad.service';

// describe agrupa las pruebas relacionadas con una unidad.
describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  // Se ejecuta antes de cada it para evitar que un test contamine a otro.
  beforeEach(() => {
    // TestBed crea la instancia como lo haria Angular en la aplicacion.
    // Aqui probamos el componente directamente, sin pulsar el boton del HTML.
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    // Sin esta llamada, los cambios del componente todavia no se reflejan en el DOM.
    // Los tests de este archivo no consultan el DOM, pero la plantilla queda preparada.
    fixture.detectChanges();
  });

  // it describe una sola expectativa de comportamiento.
  it('crea la página', () => {
    // expect inicia la afirmación y toBeTruthy comprueba que existe una instancia.
    expect(component).toBeTruthy();
  });

  describe('Comprobar si es mayor de edad -> mayorDeEdad', () => {
    it('rechaza edades menores de 18', () => {
      // En la aplicacion, este metodo se alcanzaria desde comprobarEdad().
      // En un test unitario lo llamamos directamente para aislar esta regla.
      expect(component.mayorDeEdad(17)).toBe(false);
    });

    it('acepta la edad límite de 18', () => {
      // Se prueba el límite exacto de la regla.
      expect(component.mayorDeEdad(18)).toBe(true);
    });

    it('acepta edades mayores de 18', () => {
      // Un valor superior confirma que la regla no acepta solo el límite.
      expect(component.mayorDeEdad(30)).toBe(true);
    });
  });

  describe('Calcular edad -> calcularEdad', () => {
    it('devuelve la edad actual a partir del año de nacimiento', () => {
      const edad = 25;
      const anyoActual = new Date().getFullYear();
      const anyoNacimiento = anyoActual - edad;

      expect(component.calcularEdad(anyoNacimiento)).toBe(25);
    });

    it('permite comprobar la mayoría de edad usando la edad calculada', () => {
      const anyoActual = new Date().getFullYear();
      const anyoNacimiento = anyoActual - 18;
      const edad = component.calcularEdad(anyoNacimiento);

      expect(edad).toBe(18);
      expect(component.mayorDeEdad(edad)).toBe(true);
    });
  });

  describe('Comprobar mayoría de edad por año -> esMayorDeEdadPorAño', () => {
    it('devuelve true cuando el año de nacimiento corresponde a una persona mayor de edad', () => {
      const edad = 18;
      const anyoActual = new Date().getFullYear();
      const anyoNacimiento = anyoActual - edad;

      // El método combina calcularEdad y mayorDeEdad internamente.
      expect(component.esMayorDeEdadPorAño(anyoNacimiento)).toBe(true);
    });

    /*TODO - Mediante espías vamos controlar:
     * 1- Crear un espía para observar calcularEdad y otro para mayorDeEdad
     * 2- Ejecutar la lógica del método esMayorDeEdadPorAño
     * 3- Comprobar que calcularEdad ha sido llamado con el parámetro anyoNacimiento
     * 4- Comprobar que mayorDeEdad ha sido llamado con un parámetro que represente la edad. 
     */

    it('usa spies para observar sus colaboraciones internas', () => {

      // AÑADIDO: establecemos una persona de 20 años.
      const edad = 20;
      const anyoActual = new Date().getFullYear();
      const anyoNacimiento = anyoActual - edad;

      // AÑADIDO: creamos espías para observar las llamadas a los dos métodos.
      const calcularEdadSpy = vi.spyOn(component, 'calcularEdad');
      const mayorDeEdadSpy = vi.spyOn(component, 'mayorDeEdad');

      // AÑADIDO: ejecutamos el método principal y comprobamos que devuelve true.
      expect(component.esMayorDeEdadPorAño(anyoNacimiento)).toBe(true);

      // AÑADIDO: comprobamos que calcularEdad recibe el año de nacimiento.
      expect(calcularEdadSpy).toHaveBeenCalledWith(anyoNacimiento);

      // AÑADIDO: comprobamos que mayorDeEdad recibe la edad calculada.
      expect(mayorDeEdadSpy).toHaveBeenCalledWith(edad);
    });
  });
});

/* TODO - Vamos a hacer uso de Mocks para simular el servicio edadService
 * 1- Crear un mock por cada método del servicio EdadService
 * 2- Estos mocks devolverán un valor, siempre será la misma (es para comprobar la conexión entre el componente y el servicio)
 *    Por ejemplo, calcularEdad devolverá 42 y esMayorDeEdad true.
 * 3- Mediante TestBed configurar ese objeto como sustituto del servicio real
 * 4- Necesitaremos también el fixture y la instancia del component
 * 5- Llamada a esMayorDeEdadPorAÑo con un parámetro año, por ejmplo, 2000
 * 6- Añadir los expect para los métodos mock y que estos hayan sido llamados con un parámetro
 */
describe('HomePage con un mock de EdadService', () => {
  it('permite controlar la respuesta de la dependencia', () => {
    // El mock reemplaza al servicio real para que el test controle sus respuestas.
    // vi.fn() crea funciones falsas que tambien permiten verificar sus llamadas.
    // Los valores que pongamos en el mockReturnValue, serán los valores devueltos por el método simulado (siempre devolverá esos valores)

    // AÑADIDO: creamos un mock del servicio EdadService.
    const edadServiceMock = {
      calcularEdad: vi.fn().mockReturnValue(42),
      esMayorDeEdad: vi.fn().mockReturnValue(true)
    };

    // AÑADIDO: registramos el mock para sustituir al servicio real.
    TestBed.configureTestingModule({
      providers: [
        { provide: EdadService, useValue: edadServiceMock }
      ]
    });

    // AÑADIDO: creamos el componente utilizando el servicio simulado.
    const fixture = TestBed.createComponent(HomePage);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    // AÑADIDO: comprobamos que el método devuelve true utilizando el mock.
    expect(component.esMayorDeEdadPorAño(2000)).toBe(true);

    // AÑADIDO: comprobamos que el servicio recibe el año de nacimiento.
    expect(edadServiceMock.calcularEdad).toHaveBeenCalledWith(2000);

    // AÑADIDO: comprobamos que el servicio recibe la edad devuelta por el mock.
    expect(edadServiceMock.esMayorDeEdad).toHaveBeenCalledWith(42);
  });
});