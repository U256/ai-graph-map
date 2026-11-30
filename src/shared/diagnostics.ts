import { getAppNames, getAppStatus } from 'single-spa';
import { getSnapshot, subscribe } from './store';

let events: string[] = [];
const listeners = new Set<() => void>();

/** Отдельный журнал не влияет на бизнес-состояние задач. */
export function getEvents() {
    return events;
}

/** Снимок стабилен до следующего события для useSyncExternalStore. */
export function subscribeEvents(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/** Фиксируем наблюдаемый факт, а не предполагаем обновление чужого UI. */
export function log(message: string) {
    events = [`${new Date().toLocaleTimeString('ru-RU')} · ${message}`, ...events].slice(0, 35);
    listeners.forEach((listener) => listener());
}

/** Оболочка подключает диагностику снаружи; store ничего о ней не знает. */
export function observeApplications() {
    let previous = getSnapshot();
    const stop = subscribe(() => {
        const next = getSnapshot();
        if (next.filter !== previous.filter) log(`Общий store: фильтр → ${next.filter}`);
        else if (next.todos.length > previous.todos.length) log('Общий store: задача создана');
        else if (next.todos.length < previous.todos.length) log('Общий store: задача удалена');
        else log('Общий store: задача обновлена');
        previous = next;
    });
    const report = () => getAppNames().forEach((name) => log(`${name}: ${getAppStatus(name)}`));
    window.addEventListener('single-spa:app-change', report);
    return () => {
        stop();
        window.removeEventListener('single-spa:app-change', report);
    };
}
