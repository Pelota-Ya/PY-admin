import { expect, test } from '@playwright/test';
import { seed } from './support';

test('busca a un jugador por celular, filtra por club y abre su ficha', async ({ page }) => {
  const { club } = seed();
  await page.goto('/jugadores');
  await page.getByRole('searchbox', { name: 'Buscar' }).fill('11 0000-9999');
  await page.getByRole('combobox', { name: 'Club' }).selectOption({ label: club.name });
  const person = page.getByRole('link', { name: /Jugador Faltón/ }).filter({ visible: true });
  await expect(person).toHaveCount(1);
  // La lista nunca muestra el celular completo.
  await expect(page.getByText('1100009999')).toHaveCount(0);

  await person.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Jugador Faltón' })).toBeVisible();
  await expect(page.getByRole('link', { name: '1100009999' })).toBeVisible();
  await expect(page.getByText('No vino').first()).toBeVisible();

  // Volver conserva el club, pero no el celular buscado: no se guarda en la URL.
  await page.getByRole('link', { name: '← Jugadores' }).click();
  await expect(page.getByRole('combobox', { name: 'Club' })).toHaveValue(club.id);
  await expect(page).not.toHaveURL(/9999/);
  await expect(page.getByRole('searchbox', { name: 'Buscar' })).toHaveValue('');
});

test('una búsqueda sin resultados lo dice', async ({ page }) => {
  await page.goto('/jugadores?q=nadiesellamaasi');
  await expect(page.getByText('No encontramos a nadie con ese nombre o celular.')).toBeVisible();
});

test('una página que ya no existe deja volver a la primera', async ({ page }) => {
  await page.goto('/jugadores?q=Faltón&pagina=5');
  await page.getByRole('button', { name: 'Volver a la primera' }).click();
  await expect(page.getByRole('link', { name: /Jugador Faltón/ }).filter({ visible: true })).not.toHaveCount(0);
});
