import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { expect, test as setup } from '@playwright/test';
import { seed, totpCode } from './support';

const SESSION = 'e2e/.auth/admin.json';

/**
 * El primer ingreso de alguien del equipo, por la pantalla: contraseña, configurar la app de autenticación con la
 * clave que muestra, activar con el código y guardar los códigos de respaldo. La sesión queda para el resto.
 */
setup('alguien del equipo entra por primera vez y configura el 2FA', async ({ page }) => {
  const { admin } = seed();
  await page.goto('/');
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel('Email').fill(admin.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(admin.password);
  await page.getByRole('button', { name: 'Continuar' }).click();

  const key = page.locator('code').filter({ hasText: /^[A-Z2-7 ]+$/ });
  await expect(key).toBeVisible();
  await page.getByLabel('Código de la app').fill(totpCode((await key.textContent()) ?? ''));
  await page.getByRole('button', { name: 'Activar' }).click();

  await expect(page.getByRole('list', { name: 'Códigos de respaldo' }).getByRole('listitem')).toHaveCount(10);
  await page.getByRole('button', { name: 'Ya los guardé, entrar' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Inicio' })).toBeVisible();

  mkdirSync(dirname(SESSION), { recursive: true });
  await page.context().storageState({ path: SESSION });
});
