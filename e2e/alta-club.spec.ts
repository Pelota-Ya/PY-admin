import { expect, test } from '@playwright/test';

const API = 'http://localhost:3001';
const letters = () =>
  Array.from({ length: 5 }, () => 'abcdefghjkmnpqrstuvwxyz'[Math.floor(Math.random() * 23)]).join('');

test.describe('alta de un club', () => {
  test('da de alta un club con su dueño, lo pasa a piloto y lo suspende', async ({ page }) => {
    // El link arranca con "e2e-": el seed de la próxima corrida lo borra.
    const suffix = letters();
    const name = `E2E Alta ${suffix.toUpperCase()}`;
    const slug = `e2e-alta-${suffix}`;

    await page.goto('/clubes/nuevo');
    await expect(page.getByRole('heading', { level: 1, name: 'Nuevo club' })).toBeVisible();
    await page.getByLabel('Nombre del club').fill(name);
    await expect(page.getByLabel('Link: pelotaya.com.ar/…')).toHaveValue(slug); // se arma solo con el nombre
    await page.getByLabel('Dirección').fill('Av. Siempreviva 742');
    await page.getByLabel('Localidad').fill('Pueblo E2E');
    await page.getByLabel('Provincia').selectOption({ label: 'Buenos Aires' });
    await page.getByLabel('Nombre y apellido').fill('Dueño Nuevo');
    await page.getByLabel('Email').fill(`dueno-${suffix}-${Date.now().toString(36)}@e2e.pelotaya.com.ar`);
    await page.getByRole('button', { name: 'Crear club y cargar canchas' }).click();

    await expect(page.getByText(`${name} creado. Ahora cargá sus canchas.`)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();

    // A piloto: el link del club funciona para los jugadores.
    const state = page.getByRole('region', { name: 'Estado' });
    await state.getByLabel('Estado del club').selectOption({ label: 'Piloto' });
    await state.getByLabel('Motivo').fill('Arranca la prueba gratis');
    await state.getByRole('button', { name: `Pasar ${name} a “Piloto”` }).click();
    await expect(page.getByText(`${name}: Piloto`)).toBeVisible();
    expect((await page.request.get(`${API}/public/clubs/${slug}`)).status()).toBe(200);

    // Suspender es dañino: pide escribir el link para confirmar.
    await state.getByLabel('Estado del club').selectOption({ label: 'Suspendido' });
    await state.getByLabel('Motivo').fill('No pagó');
    const confirm = state.getByRole('button', { name: `Pasar ${name} a “Suspendido”` });
    await expect(confirm).toBeDisabled();
    await state.getByLabel(`Para confirmar, escribí ${slug}`).fill(slug);
    await confirm.click();
    await expect(page.getByText(`${name}: Suspendido`)).toBeVisible();
    // El link avisa que el club no toma reservas online.
    const pub = await page.request.get(`${API}/public/clubs/${slug}`);
    expect(pub.status()).toBe(410);
    expect((await pub.json()).code).toBe('CLUB_SUSPENDED');
  });
});
