import { expect, test } from '@playwright/test';

// Respuestas simuladas: cerrar de verdad anularía la sesión que comparten las demás pruebas.
test('si no se pudo cerrar la sesión avisa y no va al login; al reintentar, sí', async ({ page }) => {
  for (const [path, button] of [
    ['logout', 'Cerrar sesión'],
    ['sessions/revoke', /en todos lados$/],
  ] as const) {
    let fails = true;
    await page.route(`**/admin/auth/${path}`, (route) =>
      fails
        ? route.fulfill({ status: 500, json: { code: 'INTERNAL', message: 'Algo salió mal. Probá de nuevo.' } })
        : route.fulfill({ status: 204 }),
    );
    await page.goto('/');
    const close = page.getByRole('button', { name: button, exact: true });
    page.removeAllListeners('dialog');
    page.on('dialog', (d) => void d.accept());

    await close.click();
    await expect(page.getByText(/^No pudimos cerrar la sesión\./)).toBeVisible();
    await expect(page).not.toHaveURL(/\/login/);

    fails = false;
    const toLogin = page.waitForRequest((r) => r.isNavigationRequest() && new URL(r.url()).pathname === '/login');
    // Enseguida, con el aviso todavía a la vista: no tiene que tapar el botón.
    await close.click({ timeout: 2_000 });
    await toLogin;
    // Que el login termine de cargar: si no, el goto de la vuelta siguiente lo corta y falla de a ratos.
    await expect(page).toHaveURL(/\/login$/);
  }
});
