import { expect, test } from '@playwright/test';

// El admin sigue el tema del sistema, también si cambia con la pantalla abierta.
test.use({ storageState: { cookies: [], origins: [] } });

test('el admin toma el modo claro u oscuro del sistema', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/login');
  const body = page.locator('body');
  const logo = page.getByRole('img', { name: 'Pelota Ya' });
  const logoFile = () => logo.evaluate((img: HTMLImageElement) => img.currentSrc);
  await expect(body).toHaveCSS('background-color', 'oklch(0.145 0 0)');
  await expect.poll(logoFile).toContain('logo-oscuro.svg');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(body).toHaveCSS('background-color', 'oklch(1 0 0)');
  await expect.poll(logoFile).toContain('logo-claro.svg');
});
