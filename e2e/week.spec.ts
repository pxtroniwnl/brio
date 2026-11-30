import { expect, test, type Page } from '@playwright/test';

import { byLabel, byText, checkSets, Clock, expectWeek, llama, open, see, tap, tapLabel, typeInto, watchConsole } from './helpers';

/**
 * One week of real use, day by day, on a single install (the browser keeps the SQLite database between reloads).
 * The clock is fixed per step so streaks, weeks and "today" behave as on a phone.
 */
test.describe.serial('Una semana con Brio', () => {
  let page: Page;
  let clock: Clock;
  let errors: string[];

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    clock = new Clock(page);
    errors = watchConsole(page);
    await clock.day(0);
  });
  test.afterEach(() => {
    expect(errors, 'errores en consola').toEqual([]);
  });
  test.afterAll(async () => page.close());

  test('lunes: encuesta, plantillas y primer entreno', async () => {
    await open(page, '/');
    await tap(page, 'Empezar');
    await page.getByPlaceholder('¿Cómo te digo? (opcional)').fill('Alex');
    await tap(page, 'Entre 1 y 3 años');
    await tap(page, 'Continuar');
    await tap(page, '4');
    await tap(page, 'Continuar');
    await tap(page, 'Ganar músculo');
    await tap(page, 'Continuar');
    await typeInto(page, 'Hora del recordatorio', '7:30 pm');
    await expect(byLabel(page, 'Hora del recordatorio')).toHaveValue('7:30 pm');
    await tap(page, 'Terminar');
    await typeInto(page, 'Edad', '29');
    await typeInto(page, 'Altura', '178');
    await typeInto(page, 'Peso corporal', '80');
    await tap(page, 'Terminar');
    await see(page, /Alex/);

    await open(page, '/routines/templates');
    await tap(page, 'Usar esta plantilla');
    await see(page, 'Empuje');

    await clock.advance(600); // 18:00
    await tapLabel(page, 'Empezar Empuje');
    for (const [i, kg] of [[1, '60'], [2, '62,5'], [3, '62,5']] as const) {
      await tapLabel(page, new RegExp(`^Cambiar peso de la serie ${i}:`));
      await typeInto(page, /^Peso · serie/, kg);
      await tap(page, 'Listo');
    }
    for (const i of [1, 2, 3]) {
      await clock.advance(2);
      await tapLabel(page, `Serie ${i} lista`);
    }
    await tap(page, '+ Serie igual');
    await clock.advance(40);
    await tap(page, 'Terminar entrenamiento');
    await see(page, /Volumen/);
    await tap(page, 'Guardar y salir');
    await see(page, '¡Entreno completo!');
    await tap(page, 'Seguir');

    await open(page, '/');
    await see(page, /Hoy ya cumpliste|Bien hecho hoy/);
    await see(page, /80 kg/);
    await expectWeek(page, 1);
    await open(page, '/history');
    await see(page, 'Empuje');
  });

  /** Finishes the current workout through summary and rewards; returns the rewards screen text. */
  async function finishWorkout(): Promise<string> {
    await clock.advance(30);
    await tap(page, 'Terminar entrenamiento');
    await see(page, /Volumen/);
    const summary = await page.locator('body').innerText();
    await tap(page, 'Guardar y salir');
    await see(page, '¡Entreno completo!');
    await page.waitForTimeout(1500);
    const rewards = await page.locator('body').innerText();
    await tap(page, 'Seguir');
    // A level-up screen may follow the rewards.
    if (await byText(page, /Seguir|Continuar/).isVisible().catch(() => false)) await tap(page, /Seguir|Continuar/);
    return `${summary}\n---\n${rewards}`;
  }

  test('martes: le toca Jalón, registra peso, sale a mitad del entreno y vuelve', async () => {
    await clock.day(1, 7);
    await open(page, '/');
    await see(page, 'Hoy toca');
    await see(page, 'Jalón');
    await expectWeek(page, 1);

    await tap(page, 'Peso');
    await typeInto(page, 'Tu peso hoy', '79,6');
    await tap(page, 'Listo');
    await see(page, /79,6 kg/);

    await clock.day(1, 19);
    await tap(page, 'Empezar');
    await see(page, /Jalón/);
    await checkSets(page, clock, 2);
    await tapLabel(page, 'Volver al inicio; el entreno sigue guardado');
    await see(page, 'Entreno en curso');
    await tap(page, 'Continuar');
    await checkSets(page, clock, 3, 3);
    await tapLabel(page, 'Pausar');
    await tapLabel(page, 'Reanudar');
    const result = await finishWorkout();
    expect(result).toMatch(/Jalón/);
    await open(page, '/');
    await expectWeek(page, 2);
  });

  test('miércoles: crea una rutina y un ejercicio propio; un entreno corto no cuenta', async () => {
    await clock.day(2, 13);
    await open(page, '/routines/edit');
    await page.getByLabel('Nombre de la rutina', { exact: true }).fill('Brazos');
    await tap(page, 'V');
    await tap(page, /Agregar tu primer ejercicio/);
    await page.getByPlaceholder('Buscar ejercicio').fill('curl martillo en polea');
    await tap(page, /Crea tu propio ejercicio/);
    await page.getByPlaceholder('Remo en máquina').fill('Curl martillo en polea');
    await tap(page, 'Crear ejercicio');
    await see(page, 'Curl martillo en polea');
    await tap(page, /Agregar ejercicio/);
    await page.locator('[role=checkbox] >> visible=true').nth(1).click();
    await tap(page, /Agregar 1 ejercicio/);
    await tap(page, /Curl martillo en polea/);
    await typeInto(page, 'Reps', '12');
    await typeInto(page, 'Peso', '15');
    await tap(page, 'Guardar rutina');
    await open(page, '/routines');
    await see(page, 'Brazos');
    await tapLabel(page, 'Abrir Brazos');
    await see(page, 'Curl martillo en polea');

    // Two sets only: under the 3-set minimum, so it must not count for the week.
    await open(page, '/');
    await tap(page, 'Libre');
    await tapLabel(page, 'Agregar ejercicio');
    await page.locator('[role=checkbox] >> visible=true').first().click();
    await tap(page, /Agregar 1 ejercicio/);
    await checkSets(page, clock, 2);
    await finishWorkout().catch(() => {}); // an invalid workout may skip the rewards screen
    await open(page, '/');
    await expectWeek(page, 2);
    // Regression: an invalid workout used to mark today as done and hide today's routine.
    await see(page, 'Hoy toca');
    await see(page, 'Pierna');
  });

  test('jueves: repite Empuje con más peso y bate su récord', async () => {
    await clock.day(3, 18);
    await open(page, '/');
    const before = await llama(page);
    await see(page, 'Empuje');
    await tap(page, 'Empezar');
    await tapLabel(page, /^Cambiar peso de la serie 1:/);
    await typeInto(page, /^Peso · serie/, '67,5');
    await tap(page, 'Listo');
    await checkSets(page, clock, 4);
    const result = await finishWorkout();
    expect(result).toMatch(/Récord/);
    await open(page, '/');
    await expectWeek(page, 3);
    expect(await llama(page)).toBeGreaterThan(before);

    await open(page, '/progress');
    await see(page, /fuerza estimada/);
    await tapLabel(page, 'Abrir mapa de fuerza');
    await see(page, 'Mapa de fuerza');
    await see(page, /Más fuerte/);
  });

  test('viernes: cumple la meta semanal, revisa logros y registra % de grasa', async () => {
    await clock.day(4, 18);
    await open(page, '/');
    const before = await llama(page);
    await tap(page, 'Empezar');
    await checkSets(page, clock, 3);
    const result = await finishWorkout();
    expect(result).toMatch(/semana \d+ cumplida/);
    await open(page, '/');
    await expectWeek(page, 4);
    expect(await llama(page)).toBeGreaterThanOrEqual(before + 150);

    await open(page, '/achievements');
    await see(page, /Constancia/);

    await open(page, '/');
    await tap(page, '% grasa');
    await typeInto(page, /^% de grasa/, '18,5');
    await tap(page, 'Listo');
    await see(page, /Grasa medida/);
    await open(page, '/profile/weight');
    await see(page, 'Composición corporal');
    await see(page, /grasa 18,5 % \(medida\)/);
    await see(page, /79,6 kg/);
  });

  test('sábado: ajusta su perfil, unidades, meta, recordatorio y revisa sus datos', async () => {
    await clock.day(5, 10);
    await open(page, '/profile');
    await tapLabel(page, 'Editar perfil');
    await typeInto(page, 'Edad', '30');
    await tap(page, 'Guardar');
    await open(page, '/profile');
    await tap(page, 'Unidades');
    await see(page, /lb/);
    await open(page, '/');
    await see(page, /175,5 lb/); // 79.6 kg
    await open(page, '/profile');
    await tap(page, 'Unidades');

    await tap(page, 'Meta semanal');
    await typeInto(page, 'Meta semanal (días)', '5');
    await tap(page, 'Listo');
    await see(page, '5 días');
    await tap(page, 'Meta semanal');
    await typeInto(page, 'Meta semanal (días)', '4');
    await tap(page, 'Listo');
    await see(page, '4 días');

    await tap(page, 'Descanso por defecto');
    await typeInto(page, 'Descanso por defecto', '120');
    await tap(page, 'Listo');
    await see(page, '2:00');

    await tap(page, 'Recordatorio');
    await typeInto(page, 'Hora del recordatorio', '1800');
    await tap(page, 'Guardar');
    await open(page, '/profile');
    await see(page, /6:00 pm/);

    await open(page, '/profile/data');
    await see(page, 'Exportar copia');
    await open(page, '/profile/stats');
    await see(page, /Estadísticas de prueba/);
  });

  test('domingo: descansa y repasa su historial', async () => {
    await clock.day(6, 11);
    await open(page, '/');
    await see(page, 'Hoy es descanso según tu plan');
    await expectWeek(page, 4);
    await open(page, '/history');
    await see(page, 'Empuje');
    await see(page, 'Jalón');
  });

  test('lunes siguiente: semana nueva, racha de 1 y la llama no baja', async () => {
    await open(page, '/');
    const before = await llama(page);
    await clock.day(7, 8);
    await open(page, '/');
    await expectWeek(page, 0);
    await expect(byLabel(page, 'Ver racha y logros')).toContainText(/1 sem/);
    expect(await llama(page)).toBeGreaterThanOrEqual(before);
    await see(page, 'Hoy toca');
  });
});
