import { test, expect } from '@playwright/test';

// эти же данные лежат в tests/ingredients.har - меняешь тут, поменяй и там
const BUN_NAME = 'Флюоресцентная булка R2-D3';
const MAIN_NAME = 'Мясо бессмертных моллюсков Protostomia';

test.describe('Страница конструктора бургера', () => {
  test.beforeEach(async ({ page }) => {
    // моковые данные ингредиентов подставляются из HAR-файла
    await page.routeFromHAR('./tests/ingredients.har', {
      url: '**/api/ingredients',
      update: false
    });
  });

  test('добавление ингредиентов в конструктор', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(BUN_NAME)).toBeVisible();

    // конструктор изначально пуст
    await expect(page.getByText('Выберите булки').first()).toBeVisible();
    await expect(page.getByText('Выберите начинку')).toBeVisible();

    // добавляем булку
    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText('Добавить').click();

    // добавляем начинку
    const mainCard = page.locator('li', { hasText: MAIN_NAME });
    await mainCard.getByText('Добавить').click();

    // булка встала сверху и снизу конструктора
    await expect(page.getByText(`${BUN_NAME} (верх)`)).toBeVisible();
    await expect(page.getByText(`${BUN_NAME} (низ)`)).toBeVisible();
    // начинка добавлена в список
    await expect(
      page.locator('li', { hasText: MAIN_NAME }).filter({ hasNotText: 'Добавить' })
    ).toBeVisible();
  });

  test('модальное окно ингредиента открывается и закрывается', async ({
    page
  }) => {
    await page.goto('/');
    await expect(page.getByText(BUN_NAME)).toBeVisible();

    const bunCard = page.locator('li', { hasText: BUN_NAME });

    // открытие модального окна по клику на ингредиент
    await bunCard.getByText(BUN_NAME).click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();
    await expect(page.locator('#modals').getByText(BUN_NAME)).toBeVisible();

    // закрытие по клику на крестик
    await page.locator('#modals button[type="button"]').click();
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();

    // открываем снова и закрываем по клику на оверлей (за пределами окна)
    await bunCard.getByText(BUN_NAME).click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();
  });

  test('оформление заказа', async ({ page }) => {
    // моковые токены авторизации
    await page.context().addCookies([
      {
        name: 'accessToken',
        value: 'Bearer test-access-token',
        url: 'http://localhost:4000'
      }
    ]);
    await page.addInitScript(() => {
      window.localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    // моковые данные ответа на запрос данных пользователя
    await page.route('**/api/auth/user', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { email: 'test@example.com', name: 'Test User' }
        })
      })
    );

    // моковые данные ответа на запрос создания заказа
    await page.route('**/api/orders', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          name: 'Флюоресцентный бургер',
          order: { number: 12345 }
        })
      })
    );

    await page.goto('/');
    await expect(page.getByText(BUN_NAME)).toBeVisible();

    // собираем бургер
    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText('Добавить').click();
    const mainCard = page.locator('li', { hasText: MAIN_NAME });
    await mainCard.getByText('Добавить').click();

    // вызываем клик по кнопке "Оформить заказ"
    await page.getByText('Оформить заказ').click();

    // модальное окно открылось, номер заказа верный
    await expect(page.getByText('идентификатор заказа')).toBeVisible();
    await expect(page.getByText('12345')).toBeVisible();

    // конструктор пуст
    await expect(page.getByText('Выберите булки').first()).toBeVisible();
    await expect(page.getByText('Выберите начинку')).toBeVisible();

    // закрываем модальное окно и проверяем успешность закрытия
    await page.locator('#modals button[type="button"]').click();
    await expect(page.getByText('идентификатор заказа')).not.toBeVisible();
  });
});
