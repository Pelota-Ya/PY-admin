import { expect, test } from '@playwright/test';

test('calcula la cuota de un club que pregunta y arma el mensaje', async ({ page }) => {
  await page.goto('/calculadora');
  const result = page.getByRole('region', { name: 'Cuota' });
  await expect(result.getByText('Poné el precio del turno más caro de fútbol 5.')).toBeVisible();
  await expect(result.getByRole('button', { name: 'WhatsApp' })).toBeDisabled();

  await page.getByRole('button', { name: 'Una cancha más de Fútbol 5' }).click();
  await page.getByLabel('Turno más caro de Fútbol 5').fill('40000');
  // 40.000 + 60% de 40.000.
  await expect(result.getByText('$ 64.000')).toBeVisible();

  await page.getByRole('button', { name: 'Agregar Pádel' }).click();
  await expect(result.getByText('Poné el precio del turno más caro de pádel.')).toBeVisible();
  await page.getByLabel('Turno más caro de Pádel').fill('24.000');
  // Más 40% de 24.000 = 73.600, redondeado hacia abajo.
  await expect(result.getByText('$ 73.000')).toBeVisible();

  await page.getByRole('button', { name: 'Agregar Tenis' }).click();
  await expect(page.getByLabel('Turno más caro de Tenis')).toBeFocused();
  await page.getByRole('button', { name: 'Quitar Tenis' }).click();
  await expect(result.getByText('$ 73.000')).toBeVisible();

  await page.getByLabel('Nombre del club (opcional)').fill('Club Los Aromos');
  const message = page.getByTestId('message');
  await expect(message).toContainText('para Club Los Aromos');
  await expect(message).toContainText('con 3 canchas (2 de fútbol 5 y 1 de pádel)');
  await expect(result.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/\?text=.*Club%20Los%20Aromos/,
  );
});
