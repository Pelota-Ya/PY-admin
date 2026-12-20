import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { seed } from './support';

const STEPS = ['club_view', 'times_view', 'slot_selected', 'confirm_view', 'confirm_tapped', 'booked'];
/** [dispositivo, hasta qué paso llegó]: reservan 1 de 4 en total y 1 de 2 en el celular. */
const VISITS: [string, number][] = [
  ['mobile', 6],
  ['mobile', 2],
  ['desktop', 2],
  ['desktop', 1],
];

// Corre dos veces sobre el mismo club (celular y compu): se miran los porcentajes, que no cambian, y no las cantidades.
test('muestra el porcentaje de cada paso de un club, también por dispositivo', async ({ page, request }) => {
  const { club } = seed();
  for (const [device, reached] of VISITS) {
    const events = STEPS.slice(0, reached).map((name, seq) => ({ seq, name, elapsedSeconds: seq * 5 }));
    const res = await request.post(`http://localhost:3001/public/clubs/${club.slug}/visit-events`, {
      data: { visitId: randomUUID(), device, events },
    });
    expect(res.status()).toBe(202);
  }

  await page.goto('/embudo');
  await expect(page.getByRole('heading', { level: 1, name: 'Embudo' })).toBeVisible();
  // Suma todos los clubes de la base: se mira que esté, no sus números.
  await expect(page.getByText('Desde dónde reservan')).toBeVisible();
  await page
    .getByRole('link', { name: new RegExp(club.name) })
    .filter({ visible: true })
    .first()
    .click();

  await expect(page.getByRole('heading', { level: 1, name: `Embudo de ${club.name}` })).toBeVisible();
  const step = (name: string) => page.getByRole('listitem').filter({ hasText: new RegExp(`^\\d\\. ${name}`) });
  await expect(step('Abrió el link')).toContainText('100%');
  await expect(step('Entró a los horarios')).toContainText('75%');
  await expect(step('Reservó')).toContainText('25%');
  await expect(page.getByText('Todavía hay pocas visitas para sacar conclusiones.')).toBeVisible();

  await page.getByRole('button', { name: 'Celular', exact: true }).click();
  await expect(step('Reservó')).toContainText('50%');
  await page.reload();
  await expect(step('Reservó')).toContainText('50%');

  // El mes pasado no hay nada medido; el club se acaba de crear.
  await page.getByRole('button', { name: 'Mes pasado' }).click();
  await expect(page.getByText('No hay visitas medidas con esos filtros.')).toBeVisible();
  await expect(page).toHaveURL(/periodo=last_month&dispositivo=mobile/);
});

test('sin visitas pero con reservas reales, avisa que la medición puede estar fallando', async ({ page }) => {
  const { club } = seed();
  await page.route(`**/admin/clubs/${club.id}/funnel*`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...(await response.json()), visits: 0, webBookings: 8 } });
  });
  await page.goto(`/clubes/${club.id}/embudo`);
  await expect(page.getByText('No hay visitas medidas con esos filtros.')).toBeVisible();
  await expect(page.getByText(/8 reservas web reales/)).toBeVisible();
});

test('si falla, se puede reintentar; si el club no existe, lo dice', async ({ page }) => {
  const { club } = seed();
  const api = `**/admin/clubs/${club.id}/funnel*`;
  await page.route(api, (route) => route.abort());
  await page.goto(`/clubes/${club.id}/embudo`);
  const retry = page.getByRole('button', { name: /reintentar/i });
  await expect(retry).toBeVisible();
  await page.unroute(api);
  await retry.click();
  await expect(page.getByRole('heading', { level: 1, name: `Embudo de ${club.name}` })).toBeVisible();

  await page.goto(`/clubes/${randomUUID()}/embudo`);
  await expect(page.getByText(/^No encontramos ese club/)).toBeVisible();
  await expect(page.getByRole('group', { name: 'Período' })).toHaveCount(0);
});

test('muestra por semana cuántos vieron la oferta de cuenta y cuántos quedaron con cuenta', async ({ page }) => {
  const week = (w: string, views: number, tapped: number, ready: number) => ({ week: w, views, tapped, ready });
  const weeks = [
    ...['2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30'].map((w) =>
      week(w, 0, 0, 0),
    ),
    week('2026-12-07', 20, 8, 5),
    week('2026-12-14', 10, 2, 1),
  ];
  await page.route('**/admin/stats/account-offer', (route) => route.fulfill({ json: { weeks } }));
  await page.goto('/embudo');
  const section = page.getByRole('region', { name: 'Cuenta después de reservar' });
  await expect(section.getByText('Quedaron con cuenta 20% (6 de 30)')).toBeVisible();
  // La más nueva arriba.
  await expect(section.getByText('Esta semana').filter({ visible: true })).toBeVisible();
  await expect(section.getByText(/Semana del 7\/12/).filter({ visible: true })).toBeVisible();
  await expect(section.getByText(/25% \(5\)|Con cuenta 5 \(25%\)/).filter({ visible: true })).toBeVisible();
});
