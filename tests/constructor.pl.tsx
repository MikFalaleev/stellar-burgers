import { test, expect } from '@playwright/test';

const BUN_NAME = 'Флюоресцентная булка R2-D3';
const MAIN_NAME = 'Мясо бессмертных моллюсков Protostomia';
const ORDER_NUMBER = 12345;

const constructorSection = (page: import('@playwright/test').Page) =>
  page.locator('section', { hasText: 'Оформить заказ' });

test.describe('Добавление ингредиентов в конструктор', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
      update: false
    });
    await page.goto('/');
    await expect(page.getByText(BUN_NAME)).toBeVisible();
  });

  test('булка и начинка добавляются в конструктор по клику на "Добавить"', async ({
    page
  }) => {
    const constructor = constructorSection(page);

    await expect(constructor.getByText('Выберите булки').first()).toBeVisible();
    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText('Добавить').click();

    const mainCard = page.locator('li', { hasText: MAIN_NAME });
    await mainCard.getByText('Добавить').click();

    await expect(
      constructor.getByText(`${BUN_NAME} (верх)`)
    ).toBeVisible();
    await expect(
      constructor.getByText(`${BUN_NAME} (низ)`)
    ).toBeVisible();
    await expect(constructor.getByText(MAIN_NAME)).toBeVisible();
  });
});

test.describe('Модальное окно ингредиента', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
      update: false
    });
    await page.goto('/');
    await expect(page.getByText(BUN_NAME)).toBeVisible();
  });

  test('в модалке отображаются данные именно того ингредиента, по которому кликнули', async ({
    page
  }) => {
    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText(BUN_NAME).click();

    await expect(page.getByText('Детали ингредиента')).toBeVisible();
    await expect(page.locator('#modals').getByText(BUN_NAME)).toBeVisible();
    await expect(
      page.locator('#modals').getByText(MAIN_NAME)
    ).not.toBeVisible();

    await page.locator('#modals button[type="button"]').click();
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();

    const mainCard = page.locator('li', { hasText: MAIN_NAME });
    await mainCard.getByText(MAIN_NAME).click();
    await expect(page.locator('#modals').getByText(MAIN_NAME)).toBeVisible();
    await expect(
      page.locator('#modals').getByText(BUN_NAME)
    ).not.toBeVisible();
  });

  test('закрывается по клику на крестик', async ({ page }) => {
    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText(BUN_NAME).click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();

    await page.locator('#modals button[type="button"]').click();
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText(BUN_NAME).click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();

    await page
      .locator('#modals > div')
      .last()
      .click({ position: { x: 10, y: 10 } });
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();
  });
});

test.describe('Оформление заказа', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
      update: false
    });
    await page.routeFromHAR('./tests/hars/user.har', {
      url: '**/api/auth/user',
      update: false
    });
    await page.routeFromHAR('./tests/hars/order.har', {
      url: '**/api/orders',
      update: false
    });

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

    await page.goto('/');
    await expect(page.getByText(BUN_NAME)).toBeVisible();
  });

  test('сборка бургера, оформление заказа, проверка номера и очистки конструктора', async ({
    page
  }) => {
    const constructor = constructorSection(page);
    const orderModal = page.locator('#modals');

    const bunCard = page.locator('li', { hasText: BUN_NAME });
    await bunCard.getByText('Добавить').click();
    const mainCard = page.locator('li', { hasText: MAIN_NAME });
    await mainCard.getByText('Добавить').click();

    await page.getByText('Оформить заказ').click();

    await expect(orderModal.getByText('идентификатор заказа')).toBeVisible();
    await expect(orderModal.getByText(String(ORDER_NUMBER))).toBeVisible();

    await expect(constructor.getByText('Выберите булки').first()).toBeVisible();
    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    await page.locator('#modals button[type="button"]').click();
    await expect(
      orderModal.getByText('идентификатор заказа')
    ).not.toBeVisible();
  });
});
