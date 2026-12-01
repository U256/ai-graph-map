import { onScopeDispose, readonly, shallowRef } from 'vue';
import Store from '../../shared/store';

/** Подписка живёт ровно столько, сколько Vue effect scope компонента. */
export function useTodos() {
    const state = shallowRef(Store.getSnapshot());
    onScopeDispose(
        Store.subscribe(() => {
            state.value = Store.getSnapshot();
        }),
    );
    return readonly(state);
}
