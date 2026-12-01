/** Общий контракт не зависит от UI-фреймворка. */
export interface Todo {
    id: string;
    title: string;
    description: string;
    done: boolean;
}
/** Фильтр связывает Vue-панель и React-список. */
export type Filter = 'all' | 'active' | 'done';
const key = 'single-spa-todos-v1';
const initial: Todo[] = [
    {
        id: 'first',
        title: 'Познакомиться с single-spa',
        description: 'Посмотрите журнал lifecycle справа.',
        done: true,
    },
    {
        id: 'second',
        title: 'Создать задачу через Vue',
        description: 'React получит изменение через общий store.',
        done: false,
    },
    {
        id: 'third',
        title: 'Открыть Angular-карточку',
        description: 'Измените описание и вернитесь кнопкой браузера.',
        done: false,
    },
];
function restore(): Todo[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (
            Array.isArray(saved) &&
            saved.every(
                (item) =>
                    item &&
                    typeof item.id === 'string' &&
                    typeof item.title === 'string' &&
                    typeof item.description === 'string' &&
                    typeof item.done === 'boolean',
            )
        )
            return saved;
    } catch {
        /* Запрет хранилища не должен мешать работе в памяти. */
    }
    return initial;
}
let state = { todos: restore(), filter: 'all' as Filter };
const listeners = new Set<() => void>();
/** Стабильная ссылка нужна useSyncExternalStore. */
export function getSnapshot() {
    return state;
}
/** Отписка обязательна при размонтировании. */
export function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
function publish() {
    try {
        localStorage.setItem(key, JSON.stringify(state.todos));
    } catch {
        /* Работаем в памяти, если storage недоступен. */
    }
    listeners.forEach((listener) => listener());
}
/** Проверка ввода едина для фреймворков. */
export function addTodo(title: string) {
    if (!title.trim()) return;
    state = {
        ...state,
        todos: [...state.todos, { id: crypto.randomUUID(), title: title.trim(), description: '', done: false }],
    };
    publish();
}
/** Неизменяемый snapshot позволяет React обнаружить обновление. */
export function updateTodo(id: string, patch: Partial<Pick<Todo, 'title' | 'description' | 'done'>>) {
    if (patch.title !== undefined && !patch.title.trim()) return;
    state = { ...state, todos: state.todos.map((todo) => (todo.id === id ? { ...todo, ...patch } : todo)) };
    publish();
}
/** Удаление сразу отражается в Vue-статистике. */
export function removeTodo(id: string) {
    state = { ...state, todos: state.todos.filter((todo) => todo.id !== id) };
    publish();
}
/** Потребитель фильтра находится в другом приложении. */
export function setFilter(filter: Filter) {
    state = { ...state, filter };
    publish();
}

/** Общий сервис доступен фреймворкам через явный модульный API. */
const Store = { getSnapshot, subscribe, addTodo, updateTodo, removeTodo, setFilter };
export default Store;
