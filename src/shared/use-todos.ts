import { useSyncExternalStore } from 'react';
import Store from './store';

/** React получает общий snapshot без собственной копии состояния. */
export function useTodos() {
    return useSyncExternalStore(Store.subscribe, Store.getSnapshot);
}
