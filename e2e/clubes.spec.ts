import { expect, test } from '@playwright/test';
import { seed } from './support';

test.describe('clubes', () => {
  test('busca un club, abre su ficha y genera el link de contraseña de la dueña', async ({ page }) => {
    const { club } = seed();
    await page.goto('/clubes');
    await expect(page.getByRole('heading', { level: 1, name: 'Clubes' })).toBeVisible();

    await page.getByRole('searchbox').fill('e2e');
    // Tarjetas en el celular, tabla en la compu: las dos están en la página, se toca la que se ve.
    await page
      .getByRole('link', { name: new RegExp(club.name) })
      .filter({ visible: true })
      .first()
      .click();
    await expect(page.getByRole('heading', { level: 1, name: club.name })).toBeVisible();

    await page.getByRole('button', { name: /^Mandar link (para cambiar la contraseña|de contraseña)$/ }).click();
    await page.getByRole('button', { name: /^Generar link para / }).click();
    await expect(page.getByRole('status').filter({ hasText: /^Link listo para / })).toBeVisible();
  });

  test('cambia lo que se le cobra al club y vuelve al monto calculado', async ({ page }) => {
    await page.goto(`/clubes/${seed().club.id}`);
    await page.getByRole('button', { name: 'Cambiar monto' }).click();
    await page.getByLabel('Monto nuevo').fill('12.345');
    await page.getByLabel('Motivo').fill('Precio mal cargado');
    await page.getByRole('button', { name: 'Cobrar $ 12.345 ese mes' }).click();
    await expect(page.getByText('Ajustado a mano')).toBeVisible();
    await expect(page.getByText('Motivo: Precio mal cargado')).toBeVisible();

    await page.getByRole('button', { name: 'Volver al calculado' }).click();
    await page.getByLabel('Motivo').fill('Ya lo corrigieron');
    await page.getByRole('button', { name: /^Cobrar .* ese mes$/ }).click();
    await expect(page.getByText('Ajustado a mano')).toBeHidden();
  });
});
