import { useSyncExternalStore } from 'react';
import { getSnapshot, subscribe } from './store';

/** React получает общий snapshot без собственной копии состояния. */
export function useTodos() {
    return useSyncExternalStore(subscribe, getSnapshot);
}
