import { expect, test } from '@playwright/test';
import { seed } from './support';

const MONDAYS = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2026, 8, 28 + i * 7)).toISOString().slice(0, 10),
);
const weeksWith = (lastWeek: [number, number, number]) =>
  MONDAYS.map((week, i) => {
    const [web, manual, recurring] = i === 10 ? lastWeek : i === 11 ? [1, 0, 0] : [5, 5, 0];
    return { week, web, manual, recurring };
  });

test('muestra los turnos por semana, y cambia al elegir un club', async ({ page }) => {
  const { club } = seed();
  await page.route('**/admin/stats/weekly*', (route) => {
    const clubId = new URL(route.request().url()).searchParams.get('clubId');
    return route.fulfill({
      json: clubId
        ? { club: { id: clubId, name: club.name }, weeks: weeksWith([3, 1, 0]) }
        : { club: null, weeks: weeksWith([12, 6, 2]) },
    });
  });
  await page.goto('/');
  const card = page.locator('[data-slot="card"]', { hasText: 'Turnos por semana' });
  // Semana pasada 20 contra un promedio de 10; la actual (en curso) no cuenta.
  await expect(card.getByText('turnos la semana pasada')).toContainText('20');
  await expect(card.getByText('+100% contra el promedio de las semanas anteriores (10).')).toBeVisible();
  await expect(card.getByRole('table')).toContainText('Semana del 7/12');

  await card.getByLabel('Club').selectOption({ label: club.name });
  await expect(card.getByText('turnos la semana pasada')).toContainText('4');
  await expect(card.getByText(/-60% contra el promedio/)).toBeVisible();
  await expect(card.getByText('Con pocos turnos, la diferencia se mueve mucho.', { exact: false })).toBeVisible();
});

test('sin turnos en las 12 semanas lo dice, y si falla se puede reintentar', async ({ page }) => {
  const api = '**/admin/stats/weekly*';
  await page.route(api, (route) => route.abort());
  await page.goto('/');
  const card = page.locator('[data-slot="card"]', { hasText: 'Turnos por semana' });
  const retry = card.getByRole('button', { name: /reintentar/i });
  await expect(retry).toBeVisible();
  await page.unroute(api);
  const empty = MONDAYS.map((week) => ({ week, web: 0, manual: 0, recurring: 0 }));
  await page.route(api, (route) => route.fulfill({ json: { club: null, weeks: empty } }));
  await retry.click();
  await expect(card.getByText('Todavía no hubo turnos en estas 12 semanas.')).toBeVisible();
});
