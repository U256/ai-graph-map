import type { Signal } from '@angular/core';
import { computed, DestroyRef, inject, Injectable, InjectionToken, signal } from '@angular/core';
import type { DetailProps } from '../../shared/parcels';
import type { Todo } from '../../shared/store';
import Store from '../../shared/store';

/** Props обновляются host-приложением без глобальных обработчиков маршрута. */
export const DetailContext = new InjectionToken<Signal<DetailProps>>('DetailContext');

/** Компонент читает signals, а детали межфреймворковой подписки остаются в адаптере. */
@Injectable()
export class TodoState {
    private snapshot = signal(Store.getSnapshot());

    context = inject(DetailContext);

    todo = computed(() => this.snapshot().todos.find((todo) => todo.id === this.context().id));

    constructor() {
        inject(DestroyRef).onDestroy(Store.subscribe(() => this.snapshot.set(Store.getSnapshot())));
    }

    save(patch: Pick<Todo, 'title' | 'description' | 'done'>) {
        const todo = this.todo();
        if (todo) Store.updateTodo(todo.id, patch);
    }
}
