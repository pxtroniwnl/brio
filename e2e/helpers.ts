import { expect, type Page } from '@playwright/test';

/** Monday 30 Nov 2026, 08:00 local: day 0 of the simulated week. */
export const WEEK_START = new Date(2026, 10, 30, 8, 0).getTime();
const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** Simulated clock: Date.now() is fixed and only moves when the test says so (timers keep running). */
export class Clock {
  now = WEEK_START;
  constructor(private page: Page) {}
  async set(t: number) {
    this.now = t;
    await this.page.clock.setFixedTime(t);
  }
  /** Day n of the week (0 = Monday) at the given hour. */
  day = (n: number, hour = 8) => this.set(WEEK_START + n * DAY + (hour - 8) * HOUR);
  advance = (minutes: number) => this.set(this.now + minutes * 60_000);
}

/** Errors the app must never log; react-native-svg's responder props on web are a known, harmless warning. */
const IGNORED = [/Unknown event handler property/, /Download the React DevTools/];
export function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORED.some((r) => r.test(m.text()))) errors.push(m.text().slice(0, 300));
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`));
  return errors;
}

export const byText = (page: Page, text: string | RegExp) =>
  (typeof text === 'string' ? page.getByText(text, { exact: true }) : page.getByText(text)).locator('visible=true').last();
export const byLabel = (page: Page, label: string | RegExp) => page.getByLabel(label, { exact: typeof label === 'string' }).locator('visible=true').first();

export async function tap(page: Page, text: string | RegExp) {
  await byText(page, text).click();
  await page.waitForTimeout(600);
}

export async function tapLabel(page: Page, label: string | RegExp) {
  await byLabel(page, label).click();
  await page.waitForTimeout(600);
}

/** Types into a NumberField/TimeField (found by its accessibility label) and leaves it. */
export async function typeInto(page: Page, label: string | RegExp, value: string) {
  const input = page.locator('input').and(page.getByLabel(label, { exact: typeof label === 'string' })).locator('visible=true').last();
  await input.click();
  await input.fill(value);
  await input.blur();
  await page.waitForTimeout(300);
}

/** Navigates and waits for the app to render (the DB opens asynchronously on web). */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2500);
}

export async function see(page: Page, text: string | RegExp) {
  await expect(byText(page, text)).toBeVisible();
}

/** Home's week ring: "N de goal" trained days this week. */
export async function expectWeek(page: Page, done: number, goal = 4) {
  await expect(byLabel(page, 'Ver racha y logros')).toContainText(new RegExp(`${done}\\s*de ${goal}`));
}

/** Llama shown in Home's header chip. */
export async function llama(page: Page): Promise<number> {
  const text = await page.getByLabel('Ver logros', { exact: true }).locator('visible=true').first().innerText();
  return Number(text.replace(/\D/g, ''));
}

/** Checks sets from..to of the current exercise (1-based), a couple of minutes apart. Tapping a checked set unchecks it. */
export async function checkSets(page: Page, clock: { advance: (m: number) => Promise<void> }, to: number, from = 1) {
  for (let i = from; i <= to; i++) {
    await clock.advance(2);
    await page.getByLabel(`Serie ${i} lista`, { exact: true }).locator('visible=true').first().click();
    await page.waitForTimeout(500);
  }
}
