import Store from './store';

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
export function observeStore() {
    let previous = Store.getSnapshot();
    const stop = Store.subscribe(() => {
        const next = Store.getSnapshot();
        if (next.filter !== previous.filter) log(`Общий store: фильтр → ${next.filter}`);
        else if (next.todos.length > previous.todos.length) log('Общий store: задача создана');
        else if (next.todos.length < previous.todos.length) log('Общий store: задача удалена');
        else log('Общий store: задача обновлена');
        previous = next;
    });
    return stop;
}

let parcels = { 'vue-tools': 'NOT_LOADED', 'angular-detail': 'NOT_LOADED' };
/** Панель наблюдает lifecycle parcels, а не несуществующие route-based applications. */
export function getParcels() {
    return parcels;
}
/** Статус меняется только по фактическим этапам lifecycle. */
export function setParcelStatus(name: keyof typeof parcels, status: string) {
    parcels = { ...parcels, [name]: status };
    log(`${name}: ${status}`);
}

const Diagnostics = {
    getEvents,
    subscribeEvents,
    log,
    observeStore,
    getParcels,
    setParcelStatus,
};
export default Diagnostics;
