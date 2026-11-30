import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const storage = new Map();
globalThis.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
};
const source = readFileSync(new URL('../../src/shared/store.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext },
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`;
const store = await import(moduleUrl);
const start = store.getSnapshot();
let notifications = 0;
const stop = store.subscribe(() => {
    notifications += 1;
});
store.addTodo('   ');
assert.equal(store.getSnapshot(), start);
store.addTodo('  Проверка Vue → React  ');
const added = store.getSnapshot().todos.at(-1);
assert.equal(added.title, 'Проверка Vue → React');
assert.equal(start.todos.length + 1, store.getSnapshot().todos.length);
store.updateTodo(added.id, { done: true, description: 'Из Angular' }, 'Angular');
assert.equal(store.getSnapshot().todos.at(-1).done, true);
assert.equal(added.done, false);
store.setFilter('done');
assert.equal(store.getSnapshot().filter, 'done');
assert.equal(notifications, 3);
stop();
store.removeTodo(added.id);
assert.equal(notifications, 3);
assert.equal(store.getSnapshot().todos.length, start.todos.length);
const restored = await import(`${moduleUrl}#restore`);
assert.deepEqual(restored.getSnapshot().todos, store.getSnapshot().todos);
storage.set('single-spa-todos-v1', '{broken');
const recovered = await import(`${moduleUrl}#corrupted`);
assert.equal(recovered.getSnapshot().todos.length, start.todos.length);
console.log('Store: создание, immutable update, фильтр, удаление, отписка, сохранение и повреждённый JSON — OK');
