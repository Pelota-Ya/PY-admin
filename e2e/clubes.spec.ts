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
});
