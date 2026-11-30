import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { route } from '../../shared/navigation';
import type { Todo } from '../../shared/store';
import { getSnapshot, subscribe, updateTodo } from '../../shared/store';

/** Компонент читает signals, а детали межфреймворковой подписки остаются в адаптере. */
@Injectable()
export class TodoState {
    private snapshot = signal(getSnapshot());

    private path = signal(route());

    todo = computed(() => this.snapshot().todos.find((todo) => todo.id === this.path().split('/')[2]));

    constructor() {
        const stop = subscribe(() => this.snapshot.set(getSnapshot()));
        const updateRoute = () => this.path.set(route());
        window.addEventListener('single-spa:routing-event', updateRoute);
        inject(DestroyRef).onDestroy(() => {
            stop();
            window.removeEventListener('single-spa:routing-event', updateRoute);
        });
    }

    save(patch: Pick<Todo, 'title' | 'description' | 'done'>) {
        const todo = this.todo();
        if (todo) updateTodo(todo.id, patch);
    }
}
