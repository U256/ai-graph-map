# ai-graph-map

Браузерная лаборатория single-spa: todo SPA без backend и SSR.

## Запуск

Node.js: версия согласно `engines` в `package.json`.

```sh
npm install
npm run dev
```

Откройте адрес Vite. Для production: `npm run build`, затем `npm run preview`.
Production использует `/ai-graph-map/`. Хостинг должен перенаправлять неизвестные пути
в `index.html`, иначе прямое открытие карточки даст серверный 404.

## Что смотреть в коде

- `src/main.tsx` — запуск React-host и BrowserRouter.
- `src/App.tsx` — маршруты в JSX и ленивые импорты страниц.
- `src/shared/react/ui/shell/index.tsx` — общая React-оболочка маршрутов с навигацией, диагностикой и `Outlet`.
- `src/pages/` — компоненты страниц; страницы задач и карточки встраивают Vue и Angular через parcels.
- `src/shared/parcels.ts` — ленивые загрузчики и диагностика lifecycle parcels.
- `src/apps/{tools,detail}/entry.ts` — lifecycle Vue и Angular; контейнер приходит от React,
  Angular получает id и callback навигации через props, а не читает URL.
- `src/shared/store.ts` — framework-agnostic singleton, immutable snapshots, подписки и localStorage.
- `src/shared/diagnostics.ts` — внешний наблюдатель состояния и lifecycle parcels; store не знает о журнале.
- `src/apps/tools/Tools.vue` — обычный Vue SFC с `v-model` и шаблоном; entry содержит только lifecycle.
- `src/apps/detail/Detail.ts` и `detail.html` — standalone Angular-компонент и шаблон, отдельно от запуска.
- `src/shared/use-todos.ts`, `src/apps/tools/use-todos.ts`, `src/apps/detail/todo-state.ts` —
  адаптеры подписки для React, Vue и Angular с очисткой при размонтировании.
- `src/shared/navigation.ts` — ссылки с production base для Angular.
- `src/pages/about/AboutPage.tsx` — React `use(Promise)` + Suspense, error boundary и повторный запрос.
- `public/about.json` — данные «О нас»: никакого API. Задержка загрузки намеренная.
- `vite.config.ts` — единая сборка с отдельными ленивыми модулями приложений.

| Маршрут        | Содержимое React-host                                      |
| -------------- | ---------------------------------------------------------- |
| `/` и `/todos` | React-оболочка, React-список, Vue-форма/фильтры/статистика |
| `/todos/:id`   | React-оболочка, Angular-карточка                           |
| `/about`       | React-оболочка, React Suspense                             |

Создайте задачу во Vue: она появится в React. Поменяйте checkbox в React:
Vue-статистика обновится. Откройте карточку Angular, сохраните описание, нажмите
«Назад», затем «Вперёд». В журнале справа видны состояния parcels и изменения общего store.
Данные переживают reload; фильтр и журнал живут только в текущей сессии документа.

### Границы демо

Это React-host со встроенными single-spa parcels, **не набор route-based applications и не независимые деплои**:
Vite собирает единый граф модулей и сохраняет один экземпляр store. Здесь намеренно нет
CDN, SystemJS, import map и нескольких dev-серверов. При переходе к раздельным сборкам
нужно вынести shared-модули в external-зависимости и настроить import map.
Angular standalone работает через JIT и zoneless change detection; Angular CLI, AOT и
Zone.js здесь не требуются. Это учебный компромисс: JIT увеличивает размер Angular chunk.

## Проверки демо

```sh
npm run check:logic
npm run check-types
npm run build
npx playwright install chromium
# В отдельном терминале: npm run dev
npm run check:ui
```

`check-types` проверяет TypeScript и Vue-шаблоны через vue-tsc. Angular использует JIT,
поэтому его шаблон проверяется браузерными сценариями, а не Angular AOT-компилятором.

`check:ui` использует уже запущенный сервер, не запускает свой. Другой адрес можно
передать через `DEMO_URL`, включая production base при проверке preview.
`npm run verify` также проверяет форматирование. `npm run lint` меняет файлы автофиксом.

## Правила работы

Договорённости с владельцем, конвенции кода и правила проверки — в [`AGENTS.md`](./AGENTS.md).
При их изменении сначала обновляется `AGENTS.md`, затем этот файл.

- Простая задача — простое решение, без самовольного расширения объёма.
- Проверки соразмерны изменениям; для документации прогон приложения не нужен.
- Чужие правки не откатываются, коммиты — только по прямой просьбе владельца.

## Стиль

Prettier и ESLint (airbnb + airbnb-typescript) — настройки в `.prettierrc.mjs` и `.eslintrc.cjs`.
Конфигурацию и существующий стиль не менять по вкусу; отключение правил согласовывать с владельцем.

- Компоненты — с именованными экспортами; Vue SFC использует стандартный `script setup`.
- Комментарии, JSDoc и тексты интерфейса — по-русски.
- JSDoc — на каждом экспорте; комментарии объясняют причины, а не пересказывают код.
- Типы импортируются через `import type`.
- Сервисы используются через модульный API: `Diagnostics.log(...)`, `Store.addTodo(...)`.
  Собственные сервисы имеют default-объект; библиотеки без default API — namespace import
  (`import * as SingleSpa`). Компоненты сохраняют именованные экспорты.
- Логику отделять от отрисовки; модули делить по ответственности, а не ужимать ради лимитов линтера.
