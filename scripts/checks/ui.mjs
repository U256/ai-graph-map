import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.DEMO_URL ?? 'http://127.0.0.1:5173';
const browser = await chromium.launch({ headless: true });
try {
    const page = await browser.newPage();
    const errors = [];
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);
    await page.getByRole('heading', { name: /Ваши задачи/ }).waitFor();
    await page
        .locator('.app-statuses > div')
        .filter({ hasText: 'vue-tools' })
        .getByText('MOUNTED', { exact: true })
        .waitFor();
    assert.equal(
        requests.some((url) => url.includes('/apps/detail/')),
        false,
        'Angular не нужен на начальном экране',
    );
    await page.evaluate(() => {
        window.__demoDocument = 'same-document';
    });
    await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Браузерная проверка');
    await page.getByRole('button', { name: '+ Добавить' }).click();
    const task = page.getByRole('link', { name: /Браузерная проверка/ });
    await task.waitFor();
    await page.getByRole('checkbox', { name: 'Выполнено: Браузерная проверка', exact: true }).check();
    assert.match(await page.getByTestId('vue-stats').innerText(), /2 из 4/);
    await page.getByRole('button', { name: 'В работе', exact: true }).click();
    assert.equal(await task.count(), 0);
    await page.getByRole('button', { name: 'Все', exact: true }).click();
    await task.click();
    await page.getByRole('heading', { name: 'Детали имеют значение' }).waitFor();
    await page.getByRole('textbox', { name: 'Описание', exact: true }).fill('Изменено в Angular');
    await page.getByRole('button', { name: 'Сохранить изменения' }).click();
    await page.getByRole('status').filter({ hasText: 'Сохранено' }).waitFor();
    const detailUrl = page.url();
    await page.goBack();
    await page.getByRole('link', { name: /Браузерная проверка Изменено в Angular/ }).waitFor();
    await page.goForward();
    await page.getByRole('heading', { name: 'Детали имеют значение' }).waitFor();
    assert.equal(await page.evaluate(() => window.__demoDocument), 'same-document');
    await page.reload();
    await page.getByRole('heading', { name: 'Детали имеют значение' }).waitFor();
    assert.equal(await page.getByRole('textbox', { name: 'Описание', exact: true }).inputValue(), 'Изменено в Angular');
    assert.equal(page.url(), detailUrl);
    const angularHost = await page.locator('todo-detail').elementHandle();
    await page.evaluate(() => {
        history.pushState(null, '', new URL('third', window.location.href));
        window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await page.getByRole('textbox', { name: 'Название', exact: true }).filter({ visible: true }).waitFor();
    await page.waitForFunction(() => document.querySelector('todo-detail input')?.value === 'Открыть Angular-карточку');
    assert.equal(await angularHost.evaluate((host) => host === document.querySelector('todo-detail')), true);
    await page.goBack();
    await page.waitForFunction(() => document.querySelector('todo-detail input')?.value === 'Браузерная проверка');
    await page.getByRole('link', { name: '← К списку задач' }).click();
    await page.getByRole('heading', { name: /Ваши задачи/ }).waitFor();
    await page
        .locator('.app-statuses > div')
        .filter({ hasText: 'angular-detail' })
        .getByText('NOT_MOUNTED', { exact: true })
        .waitFor();
    await page.getByRole('link', { name: 'О нас ↗' }).click();
    await page.getByRole('status').filter({ hasText: 'Загружаем' }).waitFor();
    await page.getByRole('heading', { name: 'Не монолит. И не разрозненные острова.' }).waitFor();
    await page.getByRole('button', { name: 'Загрузить снова' }).click();
    await page.getByRole('status').filter({ hasText: 'Загружаем' }).waitFor();
    await page.getByRole('heading', { name: 'Не монолит. И не разрозненные острова.' }).waitFor();
    await page.getByRole('button', { name: 'Проверить ошибку' }).click();
    await page.getByRole('alert').filter({ hasText: 'Не удалось' }).waitFor();
    await page.getByRole('button', { name: 'Загрузить снова' }).click();
    await page.getByRole('heading', { name: 'Не монолит. И не разрозненные острова.' }).waitFor();
    await page
        .getByRole('link', { name: /Задачи/, exact: false })
        .first()
        .click();
    await page.getByRole('heading', { name: /Ваши задачи/ }).waitFor();
    await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Проверка повторного монтирования');
    await page.getByRole('button', { name: '+ Добавить' }).click();
    await page.getByRole('link', { name: /Проверка повторного монтирования/ }).waitFor();
    const journal = page.getByRole('list', { name: 'Журнал событий' });
    assert.match(await journal.locator('li').first().innerText(), /Общий store: задача создана/);
    await page.getByRole('checkbox', { name: 'Выполнено: Проверка повторного монтирования', exact: true }).check();
    assert.match(await page.getByTestId('vue-stats').innerText(), /3 из 5/);
    assert.match(await journal.locator('li').first().innerText(), /Общий store: задача обновлена/);
    await page.getByRole('button', { name: 'Удалить: Проверка повторного монтирования', exact: true }).click();
    await page.getByRole('button', { name: 'Удалить: Браузерная проверка', exact: true }).click();
    assert.equal(await task.count(), 0);
    const prefix = new URL(base).pathname.replace(/\/$/, '');
    await page.goto(`${new URL(base).origin}${prefix}/todos/missing`);
    await page.getByText('Задача не найдена. Возможно, она была удалена.').waitFor();
    await page.goto(`${new URL(base).origin}${prefix}/unknown`);
    await page.getByRole('heading', { name: 'Страница не найдена' }).waitFor();
    assert.deepEqual(errors, []);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('link', { name: 'Вернуться к задачам' }).click();
    await page.getByRole('heading', { name: /Ваши задачи/ }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    console.log(
        'UI: React ↔ Vue ↔ Angular, filters, Back/Forward, deep link, persistence, Suspense/error/retry, 404, mobile — OK',
    );
} finally {
    await browser.close();
}
