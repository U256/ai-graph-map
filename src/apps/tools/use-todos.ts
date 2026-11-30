import { onScopeDispose, readonly, shallowRef } from 'vue';
import { getSnapshot, subscribe } from '../../shared/store';

/** Подписка живёт ровно столько, сколько Vue effect scope компонента. */
export function useTodos() {
    const state = shallowRef(getSnapshot());
    onScopeDispose(
        subscribe(() => {
            state.value = getSnapshot();
        }),
    );
    return readonly(state);
}
